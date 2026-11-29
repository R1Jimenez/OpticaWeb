import { h, ref } from 'vue'
import { createPinia, setActivePinia } from 'pinia'
import InvEdFilt from '../InvEdFilt.vue'
import InvEdTabla from '../InvEdTabla.vue'
import { useSucursalStore } from '../../../../stores/sucursal'

const API = 'http://127.0.0.1:8000'

const fila = (sucursal_id, sucursal, extra = {}) => ({
    sucursal_id, sucursal, producto_id: 36, codigo: '0102840083000000000', producto: 'LATIV LV G18 UNISEX~COMPLETO PASTA',
    existe: true, punto_reorden: 0, existencia_actual: 0, activo: true, ...extra,
})

const filas = [
    fila(1, 'Almacen Central'),
    fila(2, 'Jilotepec', { existe: false, activo: false }),
    fila(8, 'Smart Torres Del Sur', { existencia_actual: 1 }),
]

const montar = () => {
    const pinia = createPinia()
    setActivePinia(pinia)
    useSucursalStore().sucursalSeleccionada = { id: 8, nombre: 'Smart Torres Del Sur' }
    const Vista = {
        setup() {
            const tabla = ref(null)
            const filtros = ref(null)
            return () => h('div', [
                h(InvEdFilt, {
                    pendientes: tabla.value?.pendientes ?? 0,
                    guardando: tabla.value?.guardando ?? false,
                    onConsultar: (f) => { filtros.value = f },
                    onGuardar: () => tabla.value?.guardar(),
                }),
                filtros.value ? h(InvEdTabla, { ref: tabla, filtros: filtros.value }) : null,
            ])
        },
    }
    cy.mount(Vista, { global: { plugins: [pinia] } })
}

describe('Almacén - Edición de inventario', () => {
    beforeEach(() => {
        cy.viewport(1400, 1000)
        cy.intercept('GET', `${API}/sucursales/all`, [{ id: 1, sucursal: 'Almacen Central' }, { id: 8, sucursal: 'Smart Torres Del Sur' }])
        cy.intercept('GET', `${API}/atributos/all`, [{ id: 1, atributo: 'Tipo' }, { id: 2, atributo: 'Marca' }])
        cy.intercept('GET', `${API}/atributosvalores/all`, [
            { id: 10, atributo_id: 2, clave: '01', descripcion: 'RayBan' },
            { id: 11, atributo_id: 2, clave: '02', descripcion: 'Lativ' },
            { id: 20, atributo_id: 1, clave: '01', descripcion: 'Armazón' },
        ])
        cy.intercept('GET', `${API}/inventario/edicion*`, { total: 3, pagina: 1, por_pagina: 25, items: filas }).as('edicion')
    })

    it('no muestra la tabla hasta consultar con datos de búsqueda', () => {
        montar()
        cy.get('.InvEdTabla').should('not.exist')
        cy.get('[data-cy=inv-consultar]').click()
        cy.get('[data-cy=inv-error-busqueda]').should('contain', 'Indique el producto')
        cy.get('.InvEdTabla').should('not.exist')
        cy.get('[data-cy=inv-codigo]').type('0102840083')
        cy.get('[data-cy=inv-consultar]').click()
        cy.wait('@edicion').its('request.url').should('include', 'codigo=0102840083')
        cy.get('[data-cy=inv-error-busqueda]').should('not.exist')
        cy.get('[data-cy=inv-fila]').should('have.length', 3)
    })

    it('consulta con los filtros y atributos elegidos', () => {
        montar()
        // aunque el encabezado tenga una sucursal elegida, aquí se consultan todas
        cy.get('[data-cy=inv-sucursal] option:selected').should('have.text', 'Todas')
        cy.get('[data-cy=inv-atributo-2] option').should('have.length', 3).eq(1).should('have.text', 'Lativ')
        cy.get('[data-cy=inv-producto]').type('LATIV LV G18')
        cy.get('[data-cy=inv-atributo-2]').select('Lativ')
        cy.get('[data-cy=inv-consultar]').click()
        cy.wait('@edicion').its('request.url').should('include', 'producto=LATIV+LV+G18')
            .and('include', 'estatus=1').and('include', 'valores=11').and('not.include', 'sucursal_id')
        cy.get('[data-cy=inv-fila]').should('have.length', 3)
        cy.get('[data-cy=inv-fila]').eq(1).find('[data-cy=inv-activo]').should('not.be.checked')
        cy.get('[data-cy=inv-guardar]').should('be.disabled')
    })

    it('calcula la existencia final, valida mermas y guarda solo lo modificado', () => {
        cy.intercept('POST', `${API}/inventario/edicion`, { actualizados: 1, creados: 1, movimientos: 2 }).as('guardar')
        montar()
        cy.get('[data-cy=inv-producto]').type('LATIV')
        cy.get('[data-cy=inv-consultar]').click()
        cy.wait('@edicion')

        cy.get('[data-cy=inv-fila]').eq(2).within(() => {
            cy.get('[data-cy=inv-entrada]').type('5')
            cy.get('[data-cy=inv-merma]').type('7')
            cy.get('[data-cy=inv-final]').should('have.text', '-1').and('have.class', 'negativa')
            cy.get('[data-cy=inv-merma]').should('have.class', 'invalido')
            cy.get('[data-cy=inv-merma]').clear().type('2')
            cy.get('[data-cy=inv-final]').should('have.text', '4')
            cy.get('[data-cy=inv-reorden]').clear().type('3')
        })
        cy.get('[data-cy=inv-fila]').eq(1).within(() => {
            cy.get('[data-cy=inv-activo]').check()
            cy.get('[data-cy=inv-entrada]').type('2')
        })
        cy.get('[data-cy=inv-pendientes]').should('contain', '2 cambio(s)')
        cy.get('[data-cy=inv-guardar]').should('contain', 'Guardar (2)').click()

        cy.wait('@guardar').its('request.body.cambios').should('deep.equal', [
            { sucursal_id: 2, producto_id: 36, entrada: 2, merma: 0, activo: true },
            { sucursal_id: 8, producto_id: 36, entrada: 5, merma: 2, punto_reorden: 3 },
        ])
        cy.get('[data-cy=inv-aviso]').should('contain', '1 alta(s) en sucursal').and('contain', '2 movimiento(s)')
        cy.get('[data-cy=inv-guardar]').should('be.disabled')
    })

    it('no guarda si hay renglones inválidos', () => {
        cy.intercept('POST', `${API}/inventario/edicion`, cy.spy().as('post'))
        montar()
        cy.get('[data-cy=inv-producto]').type('LATIV')
        cy.get('[data-cy=inv-consultar]').click()
        cy.wait('@edicion')
        cy.get('[data-cy=inv-fila]').eq(0).find('[data-cy=inv-merma]').type('1')
        cy.get('[data-cy=inv-guardar]').click()
        cy.get('[data-cy=inv-aviso]').should('contain', 'Revise 1 renglón')
        cy.get('@post').should('not.have.been.called')
    })
})
