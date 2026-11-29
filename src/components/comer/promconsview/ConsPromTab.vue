<style scoped>
.PromTable {
    width: 98%;
    background: radial-gradient(
        ellipse at center,
        #F0F0F0 50%,
        #BCBCBC 100%
    );
    border: 2px solid #FB1C2E;
    border-radius: 22px;
    overflow: hidden;
    flex-shrink: 0;
}

.PromTablHeader {
    width: 100%;
    padding: 12px 16px;
    background-color: #130348;
    border-bottom: 2px solid #FB1C2E;
}

.PromTablHeader span {
    color: white;
    font-size: 1.1rem;
    font-weight: 700;
}

.HeadProd {
    width: 100%;
    overflow-x: auto;
}

table {
    width: 100%;
    border-collapse: collapse;
    table-layout: fixed;
}

.Prod tr {
    background-color: #F5F5F5;
}

.Prod th {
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

.bodyT tr {
    border-bottom: 1px solid #F0F0F0;
    transition: background 0.15s;
}

.bodyT tr:last-child { border-bottom: none; }
.bodyT tr:hover { background-color: #FAFAFA; }

.bodyT td {
    padding: 10px;
    font-size: 1rem;
    color: #130348;
    text-align: center;
    white-space: normal;
    word-break: break-word;
    overflow-wrap: break-word;
    border: 1px solid #130348;   
}

.bodyT td:nth-child(1) {
    text-align: left;
}

.Accion {
    cursor: pointer;
}

.Accion:hover {
    text-decoration: underline;
}
</style>

<template>
    <div class="PromTable">
        <div class="PromTablHeader">
            <span>
                Mostrando Descuentos Disponibles
            </span>
        </div>
        <div class="HeadProd">
            <table>
                <colgroup>
                    <col style="width: 36%;">
                    <col style="width: 10%;">
                    <col style="width: 10%;">
                    <col style="width: 7%;">
                    <col style="width: 11%;">
                    <col style="width: 11%;">
                    <col style="width: 5%;">
                    <col style="width: 10%;">
                </colgroup>
                <thead class="Prod">
                    <tr>
                        <th>Nombre</th>
                        <th>Descuento (%)</th>
                        <th>Dec. Vendedor (%)</th>
                        <th>Acumulativo</th>
                        <th>Inicio Vigencia</th>
                        <th>Fin Vigencia</th>
                        <th>Editar</th>
                        <th>Copiar Estructura</th>
                    </tr>
                </thead>
                <tbody class="bodyT">
                    <tr v-if="cargando">
                        <td colspan="8">Cargando promociones...</td>
                    </tr>
                    <tr v-else-if="error">
                        <td colspan="8">{{ error }}</td>
                    </tr>
                    <tr v-else-if="!sucursalId">
                        <td colspan="8">Seleccione una sucursal en el encabezado</td>
                    </tr>
                    <tr v-else-if="!filtradas.length">
                        <td colspan="8">No hay promociones con esos filtros</td>
                    </tr>
                    <tr v-for="p in filtradas" v-else :key="p.id" data-cy="promocion-fila">
                        <td>{{ p.nombre }}</td>
                        <td>{{ Number(p.descuento) }}</td>
                        <td>{{ Number(p.descuento_max_vendedor) }}</td>
                        <td>
                            <input
                                type="checkbox"
                                class="check"
                                :checked="p.acumulativa"
                                disabled
                            >
                        </td>
                        <td>{{ p.permanente ? 'Permanente' : fecha(p.fecha_inicio) }}</td>
                        <td>{{ p.permanente ? 'Permanente' : fecha(p.fecha_fin) }}</td>
                        <td>
                            <span
                                class="material-icons Accion"
                                style="color:#130348; font-size:25px;"
                                title="Editar promoción"
                                data-cy="promocion-editar"
                                @click="editar(p)"
                            >edit</span>
                        </td>
                        <td>
                            <span
                                class="Accion"
                                title="Crear una promoción nueva con esta misma estructura"
                                data-cy="promocion-copiar"
                                @click="copiar(p)"
                            >copiar</span>
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>
    </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { getPromociones } from '../../../services/PromocionesServices'
import { useSucursalStore } from '../../../stores/sucursal'

const props = defineProps({
    // { nombre, tipo, descuento, descuentoVendedor, estatus }
    filtros: { type: Object, required: true },
})

const router = useRouter()
const sucursalStore = useSucursalStore()

const promociones = ref([])
const cargando = ref(false)
const error = ref(null)
let solicitud = 0

const sucursalId = computed(() => sucursalStore.sucursalSeleccionada?.id ?? null)

// fecha local de hoy como 'YYYY-MM-DD', comparable con las fechas de la API
const hoy = () => {
    const d = new Date()
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

const estatusDe = (p, fechaHoy) => {
    if (!p.activo) return 'inactivas'
    if (p.permanente) return 'vigentes'
    if (p.fecha_inicio && p.fecha_inicio > fechaHoy) return 'programadas'
    if (p.fecha_fin && p.fecha_fin < fechaHoy) return 'vencidas'
    return 'vigentes'
}

const normalizar = (texto) => String(texto ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

const coincideNumero = (valor, filtro) => filtro === '' || filtro === null || filtro === undefined || Number(valor) === Number(filtro)

const filtradas = computed(() => {
    const f = props.filtros
    const nombre = normalizar(f.nombre).trim()
    const fechaHoy = hoy()
    return promociones.value.filter(p =>
        (!nombre || normalizar(p.nombre).includes(nombre))
        && (f.tipo === 'todas' || (f.tipo === 'acumulativas') === p.acumulativa)
        && coincideNumero(p.descuento, f.descuento)
        && coincideNumero(p.descuento_max_vendedor, f.descuentoVendedor)
        && (f.estatus === 'todas' || estatusDe(p, fechaHoy) === f.estatus)
    )
})

const fecha = (valor) => {
    if (!valor) return '-'
    const [a, m, d] = valor.slice(0, 10).split('-').map(Number)
    return `${d}/${m}/${a}`
}

const cargar = async () => {
    const actual = ++solicitud
    error.value = null
    if (!sucursalId.value) {
        promociones.value = []
        return
    }
    cargando.value = true
    try {
        // incluye las dadas de baja para poder consultarlas con el filtro de estatus
        const lista = await getPromociones({ sucursalId: sucursalId.value, incluirInactivas: true })
        if (actual === solicitud) promociones.value = lista
    } catch (e) {
        if (actual === solicitud) {
            error.value = e.message
            promociones.value = []
        }
    } finally {
        if (actual === solicitud) cargando.value = false
    }
}

const editar = (p) => router.push({ path: '/Promociones', query: { id: p.id } })

const copiar = (p) => router.push({ path: '/Promociones', query: { copiar: p.id } })

watch(sucursalId, cargar, { immediate: true })
</script>