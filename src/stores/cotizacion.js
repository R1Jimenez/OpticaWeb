import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { useAuthStore } from './auth'
import { createCotizacion } from '../services/CotizacionServices'
import { getTipoCliente } from '../services/TipoClienteServices'
import { porcentajeItem } from '../utils/promociones'

export const useCotizacionStore = defineStore('cotizacion', () => {
    const clienteSeleccionado = ref(null)
    const pacienteSeleccionado = ref(null)
    const tipoVentaSeleccionado = ref(null)
    const plazoSeleccionado = ref(null)
    const sucursalSeleccionada = ref(null)
    const productoBusqueda = ref(null)
    const pagoInicial = ref(0)
    const items = ref([])
    const descuentoPorcentaje = ref(0)
    const tipoClienteSeleccionado = ref(null)
    const promocionSeleccionada = ref(null)
    // 'promocion' | 'ambos' cuando el vendedor elige entre el descuento del cliente y la promocion
    const descuentoElegido = ref(null)

    const totalNormal = computed(() => items.value.reduce((acc, item) => {
        const precio = Number(item.precio?.precio) || 0
        const piezas = Number(item.piezas) || 0
        return acc + precio * piezas
    }, 0))

    // descuento del renglon: tipo de cliente y/o promocion (si el producto es elegible)
    function pctItem(item, promocion = promocionSeleccionada.value, eleccion = descuentoElegido.value) {
        return porcentajeItem(descuentoPorcentaje.value, promocion, item.producto, eleccion)
    }

    // total con una promocion/eleccion dada; sirve para comparar opciones antes de aplicarlas
    function calcularTotal(promocion = promocionSeleccionada.value, eleccion = descuentoElegido.value) {
        return items.value.reduce((acc, item) => {
            const subtotal = (Number(item.precio?.precio) || 0) * (Number(item.piezas) || 0)
            return acc + subtotal * (100 - pctItem(item, promocion, eleccion)) / 100
        }, 0)
    }

    const totalVenta = computed(() => calcularTotal())

    function setPromocion(promocion, eleccion = null) {
        promocionSeleccionada.value = promocion
        descuentoElegido.value = promocion ? eleccion : null
    }

    async function cargarDescuentoCliente(cliente) {
        descuentoPorcentaje.value = 0
        tipoClienteSeleccionado.value = null
        if (!cliente?.tipocliente) return
        try {
            const tipoCliente = await getTipoCliente(cliente.tipocliente)
            tipoClienteSeleccionado.value = tipoCliente
            descuentoPorcentaje.value = Number(tipoCliente?.porcentaje_descuento) || 0
        } catch {
            descuentoPorcentaje.value = 0
            tipoClienteSeleccionado.value = null
        }
    }

    function setCliente(cliente) {
        clienteSeleccionado.value = cliente
        pacienteSeleccionado.value = null
        cargarDescuentoCliente(cliente)
    }

    function limpiarCliente() {
        clienteSeleccionado.value = null
        pacienteSeleccionado.value = null
        descuentoPorcentaje.value = 0
        tipoClienteSeleccionado.value = null
    }

    function setPaciente(paciente) {
        pacienteSeleccionado.value = paciente
    }

    function setTipoVenta(tipoVenta) {
        tipoVentaSeleccionado.value = tipoVenta
    }

    function setPlazo(plazo) {
        plazoSeleccionado.value = plazo
    }

    function setSucursal(sucursal) {
        sucursalSeleccionada.value = sucursal
    }

    function setProductoBusqueda(producto) {
        productoBusqueda.value = producto
    }

    function limpiarProductoBusqueda() {
        productoBusqueda.value = null
    }

    function setPagoInicial(monto) {
        pagoInicial.value = monto
    }

    function agregarItem(item) {
        const existente = items.value.find(i => i.producto.id === item.producto.id)
        if (existente) {
            existente.piezas += item.piezas
        } else {
            items.value.push(item)
        }
    }

    function quitarItem(item) {
        items.value = items.value.filter(i => i.producto.id !== item.producto.id)
    }

    function limpiarItems() {
        items.value = []
    }

    function piezasEnCarrito(productoId) {
        const item = items.value.find(i => i.producto.id === productoId)
        return item ? item.piezas : 0
    }

    function construirPayloadCotizacion(promesaEntrega) {
        const authStore = useAuthStore()
        const payload = {
            sucursal_id: sucursalSeleccionada.value?.id ?? null,
            usuario_id: authStore.user?.user?.id ?? authStore.user?.id ?? null,
            id_cliente: clienteSeleccionado.value?.id ?? null,
            id_paciente: pacienteSeleccionado.value?.id ?? null,
            tipo_venta: tipoVentaSeleccionado.value?.id ?? null,
            plazo: plazoSeleccionado.value?.id ?? null,
            pago_inicial: Number(pagoInicial.value) || 0,
            promesa_entrega: promesaEntrega ?? null,
            productos: items.value.map(item => ({
                producto_id: item.producto.id,
                cantidad: item.piezas,
            })),
            promocion_id: promocionSeleccionada.value?.id ?? null,
            descuento_elegido: promocionSeleccionada.value ? descuentoElegido.value : null,
        }

        const faltantes = ['sucursal_id', 'usuario_id', 'id_cliente', 'id_paciente', 'tipo_venta', 'plazo', 'promesa_entrega']
            .filter(campo => payload[campo] === null || payload[campo] === undefined)
        if (faltantes.length > 0) {
            throw new Error(`Faltan datos para crear la cotización: ${faltantes.join(', ')}`)
        }
        if (payload.productos.length === 0) {
            throw new Error('Debe agregar al menos un producto a la cotización')
        }

        return payload
    }

    async function crearCotizacion(promesaEntrega) {
        const payload = construirPayloadCotizacion(promesaEntrega)
        return await createCotizacion(payload)
    }

    return {
        clienteSeleccionado,
        pacienteSeleccionado,
        tipoVentaSeleccionado,
        plazoSeleccionado,
        sucursalSeleccionada,
        productoBusqueda,
        pagoInicial,
        items,
        descuentoPorcentaje,
        tipoClienteSeleccionado,
        promocionSeleccionada,
        descuentoElegido,
        totalNormal,
        totalVenta,
        pctItem,
        calcularTotal,
        setPromocion,
        setCliente,
        limpiarCliente,
        setPaciente,
        setTipoVenta,
        setPlazo,
        setSucursal,
        setProductoBusqueda,
        limpiarProductoBusqueda,
        setPagoInicial,
        agregarItem,
        quitarItem,
        limpiarItems,
        piezasEnCarrito,
        construirPayloadCotizacion,
        crearCotizacion,
    }
})