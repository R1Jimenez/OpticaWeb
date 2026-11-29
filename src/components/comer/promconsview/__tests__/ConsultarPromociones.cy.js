import { h, ref } from 'vue'
import { createPinia, setActivePinia } from 'pinia'
import { createRouter, createMemoryHistory } from 'vue-router'
import ConsPromsEdits from '../ConsPromsEdits.vue'
import ConsPromTab from '../ConsPromTab.vue'
import { useSucursalStore } from '../../../../stores/sucursal'
import { usePromocionStore } from '../../../../stores/promocion'

const API = 'http://127.0.0.1:8000'

const base = { descuento_max_vendedor: '0.00', acumulativa: false, permanente: false, activo: true, sucursales: [] }
const promociones = [
    { ...base, id: 1, nombre: 'Día del Padre', descuento: '20.00', fecha_inicio: '2026-01-01', fecha_fin: '2099-12-31' },
    { ...base, id: 2, nombre: 'Buen Fin', descuento: '10.00', descuento_max_vendedor: '5.00', acumulativa: true, permanente: true, fecha_inicio: null, fecha_fin: null },
    { ...base, id: 3, nombre: 'Verano 2020', descuento: '15.00', fecha_inicio: '2020-06-01', fecha_fin: '2020-08-31' },
    { ...base, id: 4, nombre: 'Navidad 2099', descuento: '20.00', fecha_inicio: '2099-12-01', fecha_fin: '2099-12-31' },
    { ...base, id: 5, nombre: 'Promo vieja', descuento: '5.00', permanente: true, activo: false, fecha_inicio: null, fecha_fin: null },
]

const montar = () => {
    const pinia = createPinia()
    setActivePinia(pinia)
    useSucursalStore().setSucursal({ id: 2, sucursal: 'Jilotepec' })
    const router = createRouter({ history: createMemoryHistory(), routes: [{ path: '/:p(.*)*', component: { render: () => null } }] })
    cy.spy(router, 'push').as('push')
    const Vista = {
        setup() {
            const filtros = ref({ nombre: '', tipo: 'todas', descuento: '', descuentoVendedor: '', estatus: 'vigentes' })
            return () => h('div', [
                h(ConsPromsEdits, { modelValue: filtros.value, 'onUpdate:modelValue': v => { filtros.value = v } }),
                h(ConsPromTab, { filtros: filtros.value }),
            ])
        },
    }
    cy.mount(Vista, { global: { plugins: [pinia, router] } })
}

describe('Consultar Promociones', () => {
    beforeEach(() => {
        cy.viewport(1400, 800)
        cy.intercept('GET', `${API}/promociones/all*`, promociones).as('promociones')
    })

    it('consulta las promociones de la sucursal del header y filtra por estatus, tipo, nombre y descuentos', () => {
        montar()
        cy.wait('@promociones').its('request.query').should('include', { sucursal_id: '2', incluir_inactivas: 'true' })
        // por defecto solo vigentes
        cy.get('[data-cy=promocion-fila]').should('have.length', 2)
        cy.get('[data-cy=promocion-fila]').eq(1).should('contain', 'Permanente')
        cy.get('[data-cy=promocion-fila]').eq(0).should('contain', '1/1/2026').and('contain', '31/12/2099')

        cy.get('[data-cy=filtro-estatus]').click()
        cy.contains('.MenuItem', 'Vencidas').click()
        cy.get('[data-cy=promocion-fila]').should('have.length', 1).and('contain', 'Verano 2020')
        cy.get('[data-cy=filtro-estatus]').click()
        cy.contains('.MenuItem', 'Programadas').click()
        cy.get('[data-cy=promocion-fila]').should('have.length', 1).and('contain', 'Navidad 2099')
        cy.get('[data-cy=filtro-estatus]').click()
        cy.contains('.MenuItem', 'Dadas de baja').click()
        cy.get('[data-cy=promocion-fila]').should('have.length', 1).and('contain', 'Promo vieja')

        cy.get('[data-cy=filtro-estatus]').click()
        cy.contains('.MenuItem', 'Todas').click()
        cy.get('[data-cy=promocion-fila]').should('have.length', 5)
        cy.get('[data-cy=filtro-tipo]').click()
        cy.contains('.MenuItem', 'Acumulativas').click()
        cy.get('[data-cy=promocion-fila]').should('have.length', 1).and('contain', 'Buen Fin')
        cy.get('[data-cy=promocion-fila] input[type=checkbox]').should('be.checked').and('be.disabled')

        cy.get('[data-cy=filtro-tipo]').click()
        cy.contains('.MenuItem', 'Todas').click()
        cy.get('[data-cy=filtro-nombre]').type('dia del')
        cy.get('[data-cy=promocion-fila]').should('have.length', 1).and('contain', 'Día del Padre')
        cy.get('[data-cy=filtro-nombre]').clear()
        cy.get('[data-cy=filtro-descuento]').type('20')
        cy.get('[data-cy=promocion-fila]').should('have.length', 2)
        cy.get('[data-cy=filtro-descuento]').clear()
        cy.get('[data-cy=filtro-descuento-vendedor]').type('5')
        cy.get('[data-cy=promocion-fila]').should('have.length', 1).and('contain', 'Buen Fin')
    })

    it('editar y copiar estructura abren la pantalla de Promociones', () => {
        montar()
        cy.get('[data-cy=promocion-editar]').first().click()
        cy.get('@push').should('have.been.calledWith', { path: '/Promociones', query: { id: 1 } })
        cy.get('[data-cy=promocion-copiar]').eq(1).click()
        cy.get('@push').should('have.been.calledWith', { path: '/Promociones', query: { copiar: 2 } })
    })

    it('copiar estructura carga la promoción como nueva y sin nombre', () => {
        const pinia = createPinia()
        setActivePinia(pinia)
        const original = { ...promociones[1], sucursales: [{ id: 2, sucursal: 'Jilotepec' }], productos: [{ id: 36, etiqueta: 'ARMAZON' }] }
        cy.intercept('GET', `${API}/promociones/2`, original)
        const promo = usePromocionStore()
        cy.then(() => promo.copiar(2)).then(() => {
            expect(promo.id).to.equal(null)
            expect(promo.nombre).to.equal('')
            expect(promo.descuento).to.equal(10)
            expect(promo.acumulativa).to.equal(true)
            expect(promo.sucursalesIds).to.deep.equal([2])
            expect(promo.condiciones.productos.map(p => p.id)).to.deep.equal([36])
        })
    })
})
