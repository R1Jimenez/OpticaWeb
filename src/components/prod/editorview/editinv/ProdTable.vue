<style scoped>
.TabPrinc {
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 85%;
    padding-bottom: 10px;
    background: radial-gradient(
        ellipse at center,
        #F0F0F0 10%,
        #BCBCBC 100%
    );
    border: 2px solid #FB1C2E;
    border-radius: 22px;
    overflow: hidden;
}

.HeadTab {
    display: flex;
    flex-direction: row;
    padding: 7px 30px;
    width: 100%;
    background: radial-gradient(
        ellipse at center,
        #130348 10%,
        #07072C 100%
    );
    border-bottom: 1px solid #FB1C2E;
}

.HeadTab span {
    font-size: 1.2rem;
    font-weight: 600;
    color: white;
}

.CliBarEdi {
    width: 100%;
    padding: 5px 1rem;
    border: 2px solid #FB1C2E;
    border-radius: 25px;
    font-size: 1rem;
    transition: all 0.2s;
    background: radial-gradient(
        ellipse at bottom,
        #F0F0F0 50%,
        #BCBCBC 150%
    );
    color: #130348;
}

.CliBarEdi2 {
    width: 100%;
    padding: 5px 1rem;
    border: 2px solid #FB1C2E;
    border-radius: 25px;
    font-size: 1rem;
    transition: all 0.2s;
    background: radial-gradient(
        ellipse at bottom,
        #F0F0F0 50%,
        #BCBCBC 150%
    );
    color: #130348;
    cursor: not-allowed;
}

table {
    width: 100%;
    border-collapse: collapse;
    table-layout: fixed;
}

thead tr {
    background-color: #F5F5F5;
}

thead th {
    padding: 9px;
    text-align: center;
    font-size: 1rem;
    font-weight: 700;
    color: #130348;
    line-height: 1.2;
    word-break: break-word;
    white-space: normal;
    border-bottom: 1px solid #130348;
}

tbody tr {
    border-bottom: 1px solid #F0F0F0;
    transition: background 0.15s;
}

tbody tr:last-child { border-bottom: none; }
tbody tr:hover { background-color: #FAFAFA; }

tbody td {
    padding: 10px;
    font-size: 1rem;
    font-weight: 550;
    color: #130348;
    white-space: nowrap;
    border: 1px solid #130348;
    text-align: center;
}

tbody td:nth-child(2) {
    text-align: left;
}

.producto-cell {
    overflow: hidden;
    white-space: nowrap;
    position: relative;
    width: 100%;
}

.producto-text {
    display: inline-block;
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    vertical-align: top;
}

.producto-text.is-scrolling {
    max-width: none;
    overflow: visible;
    text-overflow: clip;
}

.CodeBox {
    display: flex;
    flex-direction: row;
    justify-content: center;
    padding: 3px 16px;
    background: radial-gradient(
        ellipse at center,
        #130348 10%,
        #07072C 100%
    );
    border-radius: 10px;
}

.CodeBox text {
    font-size: 1rem;
    font-weight: 550;
    color: white;
}
</style>

<template>
    <div class="TabPrinc">
        <div class="HeadTab">
            <span>Producto</span>
        </div>

        <table>
            <colgroup>
                <col style="width: 9%;">
                <col style="width: 11%;">
                <col style="width: 20%;">
                <col style="width: 7%;">
                <col style="width: 7%;">
                <col style="width: 5%;">
                <col style="width: 5%;">
                <col style="width: 8%;">
                <col style="width: 4%;">
            </colgroup>
            <thead>
                <tr>
                    <th>Sucursal</th>
                    <th>Código</th>
                    <th>Producto</th>
                    <th>Punto de Reorden</th>
                    <th>Existencia Actual</th>
                    <th>Entrada</th>
                    <th>Merma</th>
                    <th>Existencia Final</th>
                    <th>Activo</th>
                </tr>
            </thead>
            <tbody>
                <tr v-if="isLoading">
                    <td colspan="9">Cargando inventario...</td>
                </tr>
                <tr v-else-if="errorMessage">
                    <td colspan="9">{{ errorMessage }}</td>
                </tr>
                <tr v-else-if="!filas.length">
                    <td colspan="9">Sin productos con inventario en {{ sucursalNombre }} para esos filtros</td>
                </tr>
                <tr v-for="f in filas" v-else :key="clave(f)" data-cy="inv-fila">
                    <td>{{ f.sucursal }}</td>
                    <td>
                        <div class="CodeBox">
                            <text>{{ f.codigo || '---' }}</text>
                        </div>
                    </td>
                    <td>
                        <div
                            class="producto-cell"
                            @mouseenter="onProductoHover"
                            @mouseleave="onProductoLeave"
                        >
                            <span class="producto-text">{{ f.producto || '---' }}</span>
                        </div>
                    </td>
                    <td>
                        <input
                            type="number"
                            min="0"
                            placeholder=""
                            class="CliBarEdi"
                            v-model="ediciones[clave(f)].punto_reorden"
                            autocomplete="off"
                        />
                    </td>
                    <td>
                        <input
                            type="number"
                            placeholder=""
                            class="CliBarEdi2"
                            :value="f.existencia_actual"
                            autocomplete="off"
                            disabled
                        />
                    </td>
                    <td>
                        <input
                            type="number"
                            min="0"
                            placeholder=""
                            class="CliBarEdi"
                            v-model="ediciones[clave(f)].entrada"
                            autocomplete="off"
                        />
                    </td>
                    <td>
                        <input
                            type="number"
                            min="0"
                            placeholder=""
                            class="CliBarEdi"
                            v-model="ediciones[clave(f)].merma"
                            autocomplete="off"
                        />
                    </td>
                    <td>
                        <input
                            type="number"
                            placeholder=""
                            class="CliBarEdi2"
                            :value="existenciaFinal(f)"
                            autocomplete="off"
                            disabled
                        />
                    </td>
                    <td>
                        <span class="material-icons" style="font-size:20px;">{{ f.activo ? 'check' : 'close' }}</span>
                    </td>
                </tr>
            </tbody>
        </table>
        <Paginacion
            v-if="!errorMessage && total > POR_PAGINA"
            v-model:pagina="pagina"
            :total="total"
            :por-pagina="POR_PAGINA"
            etiqueta="productos"
        />
    </div>
</template>

<script setup>
import { ref, reactive, computed, watch, onMounted } from 'vue'
import Paginacion from '../../../Paginacion.vue'
import { getInventarioEdicion, guardarInventarioEdicion } from '../../../../services/InventarioServices'
import { getSucursales } from '../../../../services/SucursalesServices'
import { useInventarioEdicionStore } from '../../../../stores/inventarioEdicion'

const POR_PAGINA = 5

const inventarioStore = useInventarioEdicionStore()

const sucursalesCache = ref([])
const isLoading = ref(false)
const isGuardando = ref(false)
const errorMessage = ref(null)

const filas = ref([])
const total = ref(0)
const pagina = ref(1)
// filtros del modal; null = el producto con el que se abrio
const filtros = ref(null)

// clave -> valores capturados / originales; sobreviven al cambiar de pagina
const ediciones = reactive({})
const originales = reactive({})

let solicitud = 0

const clave = (f) => `${f.sucursal_id}-${f.producto_id}`

const sucursalNombre = computed(() => {
    const match = sucursalesCache.value.find((s) => s.id === inventarioStore.sucursalId)
    return match?.sucursal || 'la sucursal'
})

const onProductoHover = (event) => {
    const wrapper = event.currentTarget
    const text = wrapper.querySelector('.producto-text')
    text.classList.add('is-scrolling')

    const overflow = text.scrollWidth - wrapper.clientWidth
    if (overflow > 0) {
        const duration = Math.max(1, overflow / 40)
        text.style.transition = `transform ${duration}s linear`
        text.style.transform = `translateX(-${overflow}px)`
    } else {
        text.classList.remove('is-scrolling')
    }
}

const onProductoLeave = (event) => {
    const wrapper = event.currentTarget
    const text = wrapper.querySelector('.producto-text')
    text.style.transition = 'transform 0.3s ease'
    text.style.transform = 'translateX(0)'
    setTimeout(() => text.classList.remove('is-scrolling'), 300)
}

const entero = (valor) => (valor === '' || valor === null || valor === undefined ? 0 : Number(valor))
const esEnteroValido = (valor) => valor === '' || valor === null || valor === undefined || (Number.isInteger(Number(valor)) && Number(valor) >= 0)

const existenciaFinal = (f) => {
    const e = ediciones[clave(f)]
    return f.existencia_actual + entero(e.entrada) - entero(e.merma)
}

const inicializar = (items) => {
    items.forEach((f) => {
        const k = clave(f)
        if (ediciones[k]) return
        originales[k] = { ...f }
        ediciones[k] = { punto_reorden: f.punto_reorden, entrada: 0, merma: 0 }
    })
}

const descartarCambios = () => {
    Object.keys(ediciones).forEach((k) => { delete ediciones[k]; delete originales[k] })
}

// cambio que se enviaria al guardar, o null si el renglon no se modifico
const cambioDe = (k) => {
    const e = ediciones[k]
    const o = originales[k]
    const c = { sucursal_id: o.sucursal_id, producto_id: o.producto_id, entrada: entero(e.entrada), merma: entero(e.merma) }
    let modificado = c.entrada > 0 || c.merma > 0
    if (entero(e.punto_reorden) !== o.punto_reorden) {
        c.punto_reorden = entero(e.punto_reorden)
        modificado = true
    }
    return modificado ? c : null
}

const cambios = computed(() => Object.keys(ediciones).map(cambioDe).filter(Boolean))

const cargarInventario = async () => {
    const sucursalId = inventarioStore.sucursalId
    if (!sucursalId) {
        errorMessage.value = 'No hay sucursal seleccionada'
        return
    }

    const actual = ++solicitud
    isLoading.value = true
    errorMessage.value = null
    try {
        // solo la sucursal elegida (header o filtro), nunca todas juntas
        const consulta = { ...(filtros.value ?? { producto_id: inventarioStore.productoId }), sucursal_id: sucursalId }
        const respuesta = await getInventarioEdicion(consulta, pagina.value, POR_PAGINA)
        if (actual !== solicitud) return
        inicializar(respuesta.items)
        filas.value = respuesta.items
        total.value = respuesta.total
    } catch (e) {
        if (actual !== solicitud) return
        errorMessage.value = `Error al cargar el inventario: ${e.message}`
        filas.value = []
        total.value = 0
    } finally {
        if (actual === solicitud) isLoading.value = false
    }
}

const consultar = (nuevos) => {
    if (cambios.value.length && !confirm(`Hay ${cambios.value.length} cambio(s) sin guardar. ¿Descartarlos y consultar de nuevo?`)) return
    descartarCambios()
    if (nuevos) filtros.value = nuevos
    if (pagina.value === 1) cargarInventario()
    else pagina.value = 1
}

const guardarCambios = async () => {
    const invalidas = Object.keys(ediciones).filter((k) => {
        const e = ediciones[k]
        return ![e.punto_reorden, e.entrada, e.merma].every(esEnteroValido)
            || originales[k].existencia_actual + entero(e.entrada) - entero(e.merma) < 0
    })
    if (invalidas.length) {
        alert('Revise las cantidades: deben ser enteros positivos y la merma no puede superar la existencia')
        return false
    }
    if (!cambios.value.length) {
        alert('No hay cambios por guardar')
        return false
    }

    isGuardando.value = true
    try {
        await guardarInventarioEdicion(cambios.value)
        descartarCambios()
        await cargarInventario()
        return true
    } catch (e) {
        alert(`Error al guardar: ${e.message}`)
        return false
    } finally {
        isGuardando.value = false
    }
}

watch(pagina, cargarInventario)

onMounted(async () => {
    cargarInventario()
    try {
        sucursalesCache.value = await getSucursales()
    } catch (error) {
        console.error('Error al cargar sucursales:', error)
    }
})

defineExpose({ consultar, guardar: guardarCambios })
</script>