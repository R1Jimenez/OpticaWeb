import { createPinia, setActivePinia } from 'pinia'
import EleccionDescuentoModal from '../EleccionDescuentoModal.vue'
import { useCotizacionStore } from '../../../../stores/cotizacion'
import { useAuthStore } from '../../../../stores/auth'

const API = 'http://127.0.0.1:8000'

const promoArmazones = {
    id: 3, nombre: 'Armazones 20%', descuento: '20.00', acumulativa: false,
    productos: [{ id: 36, etiqueta: 'ARMAZON' }], atributos_valores: [],
}
const promoGeneral = { id: 4, nombre: 'Buen Fin', descuento: '5.00', acumulativa: true, productos: [], atributos_valores: [] }

const armazon = { producto: { id: 36, atributos_seleccionados: {} }, precio: { precio: '100' }, piezas: 1 }
const lente = { producto: { id: 38, atributos_seleccionados: {} }, precio: { precio: '200' }, piezas: 1 }

const montar = (pctCliente) => {
    const pinia = createPinia()
    setActivePinia(pinia)
    const store = useCotizacionStore()
    store.setSucursal({ id: 1, nombre: 'Almacen Central' })
    store.setTipoVenta({ id: 1, venta: 'Contado' })
    store.setPlazo({ id: 10, plazo: '1 semana' })
    store.clienteSeleccionado = { id: 7, nombres: 'Ana' }
    store.descuentoPorcentaje = pctCliente
    store.tipoClienteSeleccionado = pctCliente ? { id: 2, cliente: 'Frecuente', porcentaje_descuento: pctCliente } : null
    cy.mount(EleccionDescuentoModal, { global: { plugins: [pinia] } })
    return store
}

describe('Cotización - elección entre descuento de cliente y promoción', () => {
    beforeEach(() => {
        cy.viewport(1400, 800)
        cy.intercept('GET', `${API}/promociones/disponibles*`, [promoArmazones, promoGeneral]).as('disponibles')
    })

    it('cliente con descuento: pregunta y aplica solo la promoción elegida', () => {
        const store = montar(10)
        cy.wait('@disponibles').its('request.query').should('include', { sucursal_id: '1', cliente_id: '7' })
        cy.get('[data-cy=modal-descuento]').should('not.exist')

        cy.then(() => { store.agregarItem({ ...armazon }); store.agregarItem({ ...lente }) })
        cy.get('[data-cy=modal-descuento]').should('be.visible')
        // cliente + Armazones + Buen Fin + Buen Fin acumulada
        cy.get('[data-cy^=opcion-descuento-]').should('have.length', 4)
        cy.get('[data-cy=opcion-descuento-cliente]').should('contain', '10%').and('contain', '270.00')
        cy.get('[data-cy=opcion-descuento-3]').should('contain', '260.00').click()
        cy.get('[data-cy=aplicar-descuento]').click()
        cy.get('[data-cy=modal-descuento]').should('not.exist')

        cy.then(() => {
            expect(store.promocionSeleccionada.id).to.equal(3)
            expect(store.descuentoElegido).to.equal('promocion')
            expect(store.pctItem(store.items[0])).to.equal(20)
            expect(store.pctItem(store.items[1])).to.equal(10)
            expect(store.totalVenta).to.equal(260)
            store.pacienteSeleccionado = { id: 1 }
            useAuthStore().user = { id: 1 }
            const payload = store.construirPayloadCotizacion('2026-11-20')
            expect(payload).to.include({ promocion_id: 3, descuento_elegido: 'promocion' })
            // mas piezas del mismo producto no vuelven a preguntar
            store.items[0].piezas = 2
        })
        cy.get('[data-cy=modal-descuento]').should('not.exist')
    })

    it('elegir el descuento del cliente no envía promoción; "ambos" suma en promociones acumulativas', () => {
        const store = montar(10)
        cy.wait('@disponibles')
        cy.then(() => store.agregarItem({ ...lente }))
        // solo Buen Fin cubre el lente: cliente + Buen Fin + ambos
        cy.get('[data-cy^=opcion-descuento-]').should('have.length', 3)
        cy.get('[data-cy=aplicar-descuento]').click()
        cy.then(() => {
            expect(store.promocionSeleccionada).to.equal(null)
            expect(store.totalVenta).to.equal(180)
            // un producto nuevo hace aplicable otra promocion: se vuelve a preguntar
            store.agregarItem({ ...armazon })
        })
        cy.get('[data-cy=opcion-descuento-4-ambos]').should('contain', '10% + 5%').click()
        cy.get('[data-cy=aplicar-descuento]').click()
        cy.then(() => {
            expect(store.descuentoElegido).to.equal('ambos')
            expect(store.items.map(i => store.pctItem(i))).to.deep.equal([15, 15])
        })
    })

    it('cliente sin descuento: aplica directamente la promoción con menor total, sin preguntar', () => {
        const store = montar(0)
        cy.wait('@disponibles')
        cy.then(() => { store.agregarItem({ ...armazon }); store.agregarItem({ ...lente }) })
        cy.wrap(store).its('promocionSeleccionada.id').should('equal', 3)
        cy.get('[data-cy=modal-descuento]').should('not.exist')
        cy.then(() => {
            expect(store.totalVenta).to.equal(280)
            store.limpiarItems()
        })
        cy.wrap(store).should(s => expect(s.promocionSeleccionada).to.equal(null))
    })
})
