<style scoped>
.InvEdTabla {
    width: 93%;
    background: radial-gradient(
        ellipse at center,
        #F0F0F0 10%,
        #BCBCBC 100%
    );
    border: 2px solid #FB1C2E;
    border-radius: 22px;
    overflow: hidden;
    flex-shrink: 0;
}

.TablaHeader {
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    padding: 10px 16px;
    background-color: #130348;
    border-bottom: 2px solid #FB1C2E;
    color: white;
}

.TablaHeader > span {
    font-size: 1.1rem;
    font-weight: 700;
}

.Pendientes {
    padding: 2px 10px;
    border-radius: 10px;
    background: #FB1C2E;
    font-size: 0.85rem;
    font-weight: 600;
}

.Aviso {
    margin: 10px 16px 0;
    padding: 6px 12px;
    border-radius: 8px;
    background: white;
    font-size: 0.9rem;
    font-weight: 600;
}

.Aviso.error { color: #FB1C2E; border: 1px solid #FB1C2E; }
.Aviso.exito { color: #2E8B57; border: 1px solid #2E8B57; }

.Scroll {
    width: 100%;
    overflow-x: auto;
}

table {
    width: 100%;
    min-width: 1100px;
    border-collapse: collapse;
    table-layout: fixed;
}

thead tr {
    background-color: #F5F5F5;
}

th {
    padding: 8px 6px;
    text-align: center;
    font-size: 0.85rem;
    font-weight: 700;
    color: #130348;
    text-transform: uppercase;
    border-bottom: 1px solid #130348;
}

th.Izq { text-align: left; padding-left: 12px; }

tbody tr {
    border-bottom: 1px solid #E0E0E0;
    transition: background 0.15s;
}

tbody tr:hover { background-color: rgba(255, 255, 255, 0.5); }
tbody tr.modificado { background-color: rgba(88, 179, 88, 0.12); }
tbody tr.sinInventario td.Texto { color: #6C757D; }

td {
    padding: 5px 6px;
    font-size: 0.92rem;
    color: #130348;
    text-align: center;
    vertical-align: middle;
}

td.Texto {
    text-align: left;
    padding-left: 12px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.Num {
    width: 80px;
    padding: 4px 8px;
    border: 1px solid #BCBCBC;
    border-radius: 8px;
    background: white;
    color: #130348;
    font-size: 0.92rem;
    text-align: right;
    outline: none;
    box-sizing: border-box;
}

.Num:focus {
    border-color: #130348;
    box-shadow: 0 0 0 1px #130348;
}

.Num.invalido {
    border-color: #FB1C2E;
    box-shadow: 0 0 0 1px #FB1C2E;
}

.Num:disabled {
    background: #F0F0F0;
}

.Lectura {
    display: inline-block;
    min-width: 64px;
    padding: 4px 10px;
    border-radius: 8px;
    background: rgba(19, 3, 72, 0.06);
    text-align: right;
}

.Lectura.cambia {
    background: #130348;
    color: white;
    font-weight: 600;
}

.Lectura.negativa {
    background: #FB1C2E;
    color: white;
}

.Check {
    width: 17px;
    height: 17px;
    accent-color: #130348;
    cursor: pointer;
}

.Mensaje {
    padding: 16px;
}

.MensajeCaja {
    padding: 16px;
    background: white;
    border: 1px solid #BCBCBC;
    border-radius: 8px;
    text-align: center;
    font-size: 0.875rem;
    color: #6C757D;
    font-style: italic;
}
</style>

<template>
    <div class="InvEdTabla">
        <div class="TablaHeader">
            <span>{{ total ? `Mostrando ${total} registros` : 'Inventario por Sucursal' }}</span>
            <span v-if="pendientes" class="Pendientes" data-cy="inv-pendientes">{{ pendientes }} cambio(s) sin guardar</span>
        </div>

        <div v-if="aviso" class="Aviso" :class="aviso.tipo" data-cy="inv-aviso">{{ aviso.texto }}</div>

        <div v-if="cargando && !filas.length" class="Mensaje">
            <div class="MensajeCaja">Cargando inventario...</div>
        </div>
        <div v-else-if="error" class="Mensaje">
            <div class="MensajeCaja">{{ error }}</div>
        </div>
        <div v-else-if="!filas.length" class="Mensaje">
            <div class="MensajeCaja">No se encontraron productos con los filtros seleccionados</div>
        </div>
        <div v-else class="Scroll">
            <table>
                <colgroup>
                    <col style="width: 13%;">
                    <col style="width: 15%;">
                    <col style="width: 24%;">
                    <col style="width: 9%;">
                    <col style="width: 9%;">
                    <col style="width: 8%;">
                    <col style="width: 8%;">
                    <col style="width: 9%;">
                    <col style="width: 5%;">
                </colgroup>
                <thead>
                    <tr>
                        <th class="Izq">Sucursal</th>
                        <th class="Izq">Código</th>
                        <th class="Izq">Producto</th>
                        <th>Punto de Reorden</th>
                        <th>Existencia Actual</th>
                        <th>Entrada</th>
                        <th>Merma</th>
                        <th>Existencia Final</th>
                        <th>Activo</th>
                    </tr>
                </thead>
                <tbody>
                    <tr
                        v-for="f in filas"
                        :key="clave(f)"
                        :class="{ modificado: cambio(f), sinInventario: !f.existe }"
                        :title="f.existe ? '' : 'Sin inventario en esta sucursal: se crea al activarlo o darle entrada'"
                        data-cy="inv-fila"
                    >
                        <td class="Texto" :title="f.sucursal">{{ f.sucursal }}</td>
                        <td class="Texto" :title="f.codigo">{{ f.codigo }}</td>
                        <td class="Texto" :title="f.producto">{{ f.producto }}</td>
                        <td>
                            <input
                                v-model="edicion(f).punto_reorden"
                                class="Num"
                                :class="{ invalido: !esEnteroValido(edicion(f).punto_reorden) }"
                                type="number"
                                min="0"
                                step="1"
                                :disabled="guardando"
                                :aria-label="`Punto de reorden ${f.producto} en ${f.sucursal}`"
                                data-cy="inv-reorden"
                            />
                        </td>
                        <td><span class="Lectura">{{ f.existencia_actual }}</span></td>
                        <td>
                            <input
                                v-model="edicion(f).entrada"
                                class="Num"
                                :class="{ invalido: !esEnteroValido(edicion(f).entrada) }"
                                type="number"
                                min="0"
                                step="1"
                                placeholder="0"
                                :disabled="guardando"
                                :aria-label="`Entrada ${f.producto} en ${f.sucursal}`"
                                data-cy="inv-entrada"
                            />
                        </td>
                        <td>
                            <input
                                v-model="edicion(f).merma"
                                class="Num"
                                :class="{ invalido: !esEnteroValido(edicion(f).merma) || existenciaFinal(f) < 0 }"
                                :title="existenciaFinal(f) < 0 ? 'La merma supera la existencia disponible' : ''"
                                type="number"
                                min="0"
                                step="1"
                                placeholder="0"
                                :disabled="guardando"
                                :aria-label="`Merma ${f.producto} en ${f.sucursal}`"
                                data-cy="inv-merma"
                            />
                        </td>
                        <td>
                            <span
                                class="Lectura"
                                :class="{ cambia: existenciaFinal(f) !== f.existencia_actual, negativa: existenciaFinal(f) < 0 }"
                                data-cy="inv-final"
                            >{{ existenciaFinal(f) }}</span>
                        </td>
                        <td>
                            <input
                                v-model="edicion(f).activo"
                                class="Check"
                                type="checkbox"
                                :disabled="guardando"
                                :aria-label="`Activo ${f.producto} en ${f.sucursal}`"
                                data-cy="inv-activo"
                            />
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>

        <Paginacion
            v-if="!error && total > 0"
            v-model:pagina="pagina"
            :total="total"
            :por-pagina="POR_PAGINA"
            etiqueta="registros"
        />
    </div>
</template>

<script setup>
import { ref, reactive, computed, watch } from 'vue'
import Paginacion from '../../Paginacion.vue'
import { getInventarioEdicion, guardarInventarioEdicion } from '../../../services/InventarioServices'

const POR_PAGINA = 25

const props = defineProps({
    filtros: { type: Object, required: true },
})

const filas = ref([])
const total = ref(0)
const pagina = ref(1)
const cargando = ref(false)
const guardando = ref(false)
const error = ref('')
const aviso = ref(null)

// clave -> valores capturados y valores originales; sobreviven al cambiar de pagina
const ediciones = reactive({})
const originales = reactive({})

let solicitud = 0

const clave = (f) => `${f.sucursal_id}-${f.producto_id}`

const edicion = (f) => ediciones[clave(f)]

const inicializar = (items) => {
    items.forEach(f => {
        const k = clave(f)
        // conserva lo capturado; los renglones sin cambios toman los datos recien cargados
        if (ediciones[k] && cambioDe(k)) return
        originales[k] = { ...f }
        ediciones[k] = { punto_reorden: f.punto_reorden, entrada: '', merma: '', activo: f.activo }
    })
}

const entero = (valor) => (valor === '' || valor === null || valor === undefined ? 0 : Number(valor))
const esEnteroValido = (valor) => valor === '' || valor === null || valor === undefined || (Number.isInteger(Number(valor)) && Number(valor) >= 0)

const existenciaFinal = (f) => {
    const e = edicion(f)
    return f.existencia_actual + entero(e.entrada) - entero(e.merma)
}

// cambio que se enviaria al guardar, o null si el renglon no se modifico
const cambioDe = (k) => {
    const e = ediciones[k]
    const o = originales[k]
    if (!e || !o) return null
    const c = { sucursal_id: o.sucursal_id, producto_id: o.producto_id, entrada: entero(e.entrada), merma: entero(e.merma) }
    let modificado = c.entrada > 0 || c.merma > 0
    if (e.punto_reorden !== '' && entero(e.punto_reorden) !== o.punto_reorden) {
        c.punto_reorden = entero(e.punto_reorden)
        modificado = true
    }
    if (e.activo !== o.activo) {
        c.activo = e.activo
        modificado = true
    }
    return modificado ? c : null
}

const cambio = (f) => cambioDe(clave(f))

const cambios = computed(() => Object.keys(ediciones).map(cambioDe).filter(Boolean))
const pendientes = computed(() => cambios.value.length)

const descartarCambios = () => {
    Object.keys(ediciones).forEach(k => { delete ediciones[k]; delete originales[k] })
    // los renglones visibles siguen necesitando su estado editable
    inicializar(filas.value)
}

async function cargar() {
    const actual = ++solicitud
    cargando.value = true
    error.value = ''
    try {
        const respuesta = await getInventarioEdicion(props.filtros, pagina.value, POR_PAGINA)
        if (actual !== solicitud) return
        inicializar(respuesta.items)
        filas.value = respuesta.items
        total.value = respuesta.total
    } catch (e) {
        if (actual !== solicitud) return
        error.value = e.message
        filas.value = []
        total.value = 0
    } finally {
        if (actual === solicitud) cargando.value = false
    }
}

// Lo invoca la vista desde el boton Guardar
async function guardar() {
    aviso.value = null
    const invalidas = Object.keys(ediciones).filter(k => {
        const e = ediciones[k]
        const o = originales[k]
        return ![e.punto_reorden, e.entrada, e.merma].every(esEnteroValido)
            || o.existencia_actual + entero(e.entrada) - entero(e.merma) < 0
    })
    if (invalidas.length) {
        aviso.value = { tipo: 'error', texto: `Revise ${invalidas.length} renglón(es) marcados en rojo: cantidades inválidas o merma mayor a la existencia` }
        return false
    }
    if (!cambios.value.length) return false

    guardando.value = true
    try {
        const r = await guardarInventarioEdicion(cambios.value)
        descartarCambios()
        await cargar()
        aviso.value = {
            tipo: 'exito',
            texto: `Cambios guardados: ${r.actualizados} actualizado(s), ${r.creados} alta(s) en sucursal y ${r.movimientos} movimiento(s) de inventario`,
        }
        return true
    } catch (e) {
        aviso.value = { tipo: 'error', texto: e.message }
        return false
    } finally {
        guardando.value = false
    }
}

defineExpose({ guardar, pendientes, guardando, descartarCambios })

watch(() => props.filtros, () => {
    aviso.value = null
    if (pagina.value === 1) cargar()
    else pagina.value = 1
}, { immediate: true })

watch(pagina, cargar)
</script>
