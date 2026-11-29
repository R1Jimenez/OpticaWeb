<style scoped>
.ModOver {
    display: flex;
    position: fixed;
    inset: 0;
    align-items: center;
    justify-content: center;
    background: rgba(0, 0, 0, 0.5);
    z-index: 999;
}

.ModDesc {
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 50%;
    min-width: 520px;
    max-height: 90vh;
    padding-bottom: 16px;
    border: 2px solid #FB1C2E;
    border-radius: 22px;
    background: radial-gradient(
        ellipse at center,
        #F0F0F0 10%,
        #BCBCBC 100%
    );
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.25);
    overflow: hidden;
}

.ModHeader {
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 8px;
    width: 100%;
    padding: 10px 4%;
    background: radial-gradient(
        ellipse at center,
        #130348 10%,
        #07072C 100%
    );
    border-bottom: 1px solid #FB1C2E;
    box-sizing: border-box;
    color: white;
    font-size: 1.4rem;
    font-weight: 600;
}

.ModCuerpo {
    display: flex;
    flex-direction: column;
    gap: 10px;
    width: 92%;
    margin-top: 14px;
    overflow-y: auto;
}

.Intro {
    margin: 0;
    font-size: 1rem;
    color: #130348;
}

.Opcion {
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 12px;
    padding: 10px 16px;
    border: 2px solid #BCBCBC;
    border-radius: 15px;
    background: white;
    cursor: pointer;
    transition: border-color 0.15s;
}

.Opcion:hover {
    border-color: #130348;
}

.Opcion.elegida {
    border-color: #FB1C2E;
}

.Opcion input {
    accent-color: #FB1C2E;
    width: 18px;
    height: 18px;
    cursor: pointer;
}

.OpTexto {
    display: flex;
    flex-direction: column;
    flex: 1;
    gap: 2px;
}

.OpTitulo {
    font-size: 1.05rem;
    font-weight: 600;
    color: #130348;
}

.OpDetalle {
    font-size: 0.85rem;
    color: #6C757D;
}

.OpTotal {
    display: flex;
    flex-direction: column;
    align-items: end;
    font-size: 1.1rem;
    font-weight: 700;
    color: #130348;
    white-space: nowrap;
}

.OpTotal small {
    font-size: 0.75rem;
    font-weight: 500;
    color: #6C757D;
}

.FooterRow {
    display: flex;
    flex-direction: row;
    justify-content: flex-end;
    width: 92%;
    margin-top: 14px;
}

.BtnAccion {
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 7px 18px;
    border: 1.5px solid white;
    border-radius: 12px;
    background: radial-gradient(ellipse at center, #58B358 10%, #459B45 100%);
    color: white;
    font-size: 1rem;
    font-weight: 600;
    cursor: pointer;
}

.BtnAccion:hover {
    filter: brightness(1.15);
}

.BtnAccion .material-icons {
    font-size: 20px;
}
</style>

<template>
    <div v-if="abierto" class="ModOver" data-cy="modal-descuento">
        <div class="ModDesc">
            <div class="ModHeader">
                <span class="material-icons">local_offer</span>
                <span>Elegir descuento</span>
            </div>
            <div class="ModCuerpo">
                <p class="Intro">
                    El cliente tiene descuento por tipo de cliente y la cotización cumple con una promoción activa.
                    Elija el descuento que se aplicará:
                </p>
                <label
                    v-for="o in opciones"
                    :key="o.clave"
                    class="Opcion"
                    :class="{ elegida: seleccion === o.clave }"
                    :data-cy="`opcion-descuento-${o.clave}`"
                >
                    <input v-model="seleccion" type="radio" name="descuento" :value="o.clave" />
                    <div class="OpTexto">
                        <span class="OpTitulo">{{ o.titulo }}</span>
                        <span class="OpDetalle">{{ o.detalle }}</span>
                    </div>
                    <span class="OpTotal">
                        {{ formatearMoneda(o.total) }}
                        <small>total de la venta</small>
                    </span>
                </label>
            </div>
            <div class="FooterRow">
                <button class="BtnAccion" data-cy="aplicar-descuento" @click="aplicar">
                    <span class="material-icons">check</span> Aplicar
                </button>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useCotizacionStore } from '../../../stores/cotizacion'
import { getPromocionesDisponibles } from '../../../services/PromocionesServices'
import { productoElegible, describirPromocion } from '../../../utils/promociones'
import { formatearMoneda } from '../../../utils/formato'

const store = useCotizacionStore()

const disponibles = ref([])
const abierto = ref(false)
const seleccion = ref('cliente')
// combinacion cliente/descuento/promociones que el vendedor ya resolvio; no se vuelve a preguntar
let claveDecidida = null
let solicitud = 0

const cargarDisponibles = async () => {
    const sucursalId = store.sucursalSeleccionada?.id
    const actual = ++solicitud
    if (!sucursalId) {
        disponibles.value = []
        return
    }
    try {
        const lista = await getPromocionesDisponibles({
            sucursalId,
            tipoVentaId: store.tipoVentaSeleccionado?.id,
            plazoId: store.plazoSeleccionado?.id,
            clienteId: store.clienteSeleccionado?.id,
        })
        if (actual === solicitud) disponibles.value = lista
    } catch (error) {
        console.error('Error al cargar las promociones disponibles:', error)
        if (actual === solicitud) disponibles.value = []
    }
}

// promociones vigentes que cubren al menos un producto de la cotizacion
const aplicables = computed(() => disponibles.value.filter(p => store.items.some(i => productoElegible(p, i.producto))))

const pctCliente = computed(() => Number(store.descuentoPorcentaje) || 0)

const elegibles = (p) => store.items.filter(i => productoElegible(p, i.producto)).length

const opciones = computed(() => {
    const lista = [{
        clave: 'cliente',
        promo: null,
        eleccion: null,
        titulo: `Descuento por tipo de cliente: ${pctCliente.value}%`,
        detalle: `${store.tipoClienteSeleccionado?.cliente ?? 'Tipo de cliente'} · se aplica a todos los productos`,
        total: store.calcularTotal(null, null),
    }]
    aplicables.value.forEach(p => {
        const cobertura = `aplica a ${elegibles(p)} de ${store.items.length} producto(s); el resto conserva el ${pctCliente.value}% del cliente`
        lista.push({
            clave: `${p.id}`,
            promo: p,
            eleccion: 'promocion',
            titulo: `Promoción "${p.nombre}": ${Number(p.descuento)}%`,
            detalle: `${describirPromocion(p)} · ${cobertura}`,
            total: store.calcularTotal(p, 'promocion'),
        })
        if (p.acumulativa) {
            lista.push({
                clave: `${p.id}-ambos`,
                promo: p,
                eleccion: 'ambos',
                titulo: `Ambos: ${pctCliente.value}% + ${Number(p.descuento)}% (promoción acumulativa)`,
                detalle: `"${p.nombre}" · ${cobertura}`,
                total: store.calcularTotal(p, 'ambos'),
            })
        }
    })
    return lista
})

const claveDeOpcion = (promo, eleccion) => (!promo ? 'cliente' : eleccion === 'ambos' ? `${promo.id}-ambos` : `${promo.id}`)

const claveActual = () =>
    `${store.clienteSeleccionado?.id}|${pctCliente.value}|${aplicables.value.map(p => p.id).sort((a, b) => a - b).join(',')}`

const evaluar = () => {
    const lista = aplicables.value
    const actual = store.promocionSeleccionada
    const vigente = actual ? lista.find(p => p.id === actual.id) : null

    if (!lista.length) {
        abierto.value = false
        claveDecidida = null
        if (actual) store.setPromocion(null)
        return
    }

    if (pctCliente.value <= 0) {
        // sin descuento de cliente no hay nada que elegir: se aplica la promocion que deja el menor total
        abierto.value = false
        claveDecidida = null
        const mejor = vigente ?? lista.reduce((a, b) => (store.calcularTotal(b, 'promocion') < store.calcularTotal(a, 'promocion') ? b : a))
        store.setPromocion(mejor, 'promocion')
        return
    }

    // conserva la eleccion previa con los datos actualizados de la promocion
    if (vigente) store.setPromocion(vigente, store.descuentoElegido)
    else if (actual) store.setPromocion(null)

    if (claveActual() === claveDecidida) return
    seleccion.value = vigente ? claveDeOpcion(vigente, store.descuentoElegido) : 'cliente'
    abierto.value = true
}

const aplicar = () => {
    const opcion = opciones.value.find(o => o.clave === seleccion.value) ?? opciones.value[0]
    store.setPromocion(opcion.promo, opcion.eleccion)
    claveDecidida = claveActual()
    abierto.value = false
}

watch(
    () => [
        store.sucursalSeleccionada?.id,
        store.tipoVentaSeleccionado?.id,
        store.plazoSeleccionado?.id,
        store.clienteSeleccionado?.id,
    ],
    cargarDisponibles,
    { immediate: true }
)

watch(
    () => [aplicables.value.map(p => p.id).join(','), pctCliente.value, store.clienteSeleccionado?.id],
    evaluar
)
</script>
