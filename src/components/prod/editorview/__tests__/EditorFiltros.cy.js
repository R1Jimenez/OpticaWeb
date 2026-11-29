import { createPinia, setActivePinia } from 'pinia'
import EditsFilter from '../EditsFilter.vue'
import EditInv from '../EditInv.vue'
import { useSucursalStore } from '../../../../stores/sucursal'

const API = 'http://127.0.0.1:8000'

const catalogos = () => {
    cy.intercept('GET', `${API}/atributos/all`, [{ id: 1, atributo: 'Tipo' }, { id: 2, atributo: 'Marca' }])
    cy.intercept('GET', `${API}/atributosvalores/all`, [
        { id: 10, atributo_id: 1, clave: '01', descripcion: 'Lente de Contacto' },
        { id: 11, atributo_id: 1, clave: '02', descripcion: 'Armazón' },
        { id: 20, atributo_id: 2, clave: '01', descripcion: 'RayBan' },
    ])
    cy.intercept('GET', `${API}/sucursales/all`, [{ id: 1, sucursal: 'Almacen Central' }, { id: 2, sucursal: 'Jilotepec' }])
}

describe('Editor de productos - filtros por atributo', () => {
    beforeEach(() => {
        cy.viewport(1400, 900)
        catalogos()
    })

    it('carga los atributos reales y busca al elegir un valor', () => {
        const onBuscar = cy.spy().as('buscar')
        cy.mount(EditsFilter, { props: { onBuscar } })
        cy.get('.itsec button').eq(1).click()
        cy.get('[data-cy=editor-atributo-1]').should('contain', 'Todos').click()
        cy.get('[data-cy=editor-atributo-1-opciones] .DropdownItem').should('have.length', 3)
        cy.contains('[data-cy=editor-atributo-1-opciones] .DropdownItem', 'Lente de Contacto').click()
        cy.get('[data-cy=editor-atributo-1]').should('contain', 'Lente de Contacto')
        cy.get('@buscar').should('have.been.calledWithMatch', { valores: [10] })

        cy.get('[data-cy=editor-atributo-2]').click()
        cy.contains('[data-cy=editor-atributo-2-opciones] .DropdownItem', 'RayBan').click()
        cy.get('@buscar').should('have.been.calledWithMatch', { valores: [10, 20] })

        cy.get('[data-cy=editor-limpiar-atributos]').click()
        cy.get('@buscar').its('lastCall.args.0.valores').should('deep.equal', [])
    })
})

describe('Editor de productos - modal de existencias', () => {
    beforeEach(() => {
        cy.viewport(1400, 900)
        catalogos()
    })

    it('consulta solo la sucursal del header, filtra por atributos y cambia de sucursal', () => {
        cy.intercept('GET', `${API}/inventario/edicion*`, (req) => {
            const sucursal = Number(req.query.sucursal_id)
            const nombre = sucursal === 1 ? 'Almacen Central' : 'Jilotepec'
            req.reply({
                total: 1, pagina: 1, por_pagina: 5,
                items: [{
                    sucursal_id: sucursal, sucursal: nombre, producto_id: req.query.producto_id ? 36 : 99, codigo: 'X',
                    producto: req.query.producto_id ? 'LATIV LV G18' : 'OTRO PRODUCTO', existe: true, punto_reorden: 0, existencia_actual: 2, activo: true,
                }],
            })
        }).as('edicion')
        const pinia = createPinia()
        setActivePinia(pinia)
        useSucursalStore().setSucursal({ id: 2, sucursal: 'Jilotepec' })
        cy.mount(EditInv, { props: { productoId: 36 }, global: { plugins: [pinia] } })

        cy.wait('@edicion').its('request.query').should('include', { producto_id: '36', sucursal_id: '2' })
        cy.get('[data-cy=inv-fila]').should('have.length', 1).and('contain', 'Jilotepec').and('contain', 'LATIV LV G18')

        cy.get('[data-cy=inv-atributo-1]').should('contain', 'Todos').click()
        cy.contains('[data-cy=inv-atributo-1-opciones] .DropdownItem', 'Armazón').click()
        cy.get('[data-cy=inv-atributo-1]').should('contain', 'Armazón')
        cy.get('.SectBoxINPE').contains('Jilotepec').click()
        cy.contains('.DropdownItem', 'Almacen Central').click()
        cy.get('[data-cy=inv-consultar]').click()
        cy.wait('@edicion').then(({ request }) => {
            expect(request.url).to.include('valores=11').and.include('sucursal_id=1')
            expect(request.query).not.to.have.property('producto_id')
        })
        cy.get('[data-cy=inv-fila]').should('contain', 'Almacen Central').and('contain', 'OTRO PRODUCTO')
    })
})
