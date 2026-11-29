<style scoped>
.InvEdFilt {
    display: flex;
    flex-direction: column;
    width: 93%;
    background: radial-gradient(
        ellipse at center,
        #F0F0F0 10%,
        #BCBCBC 100%
    );
    border: 1.5px solid #FB1C2E;
    border-radius: 18px;
    flex-shrink: 0;
    box-sizing: border-box;
}

.InvEdHeader {
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    padding: 7px 20px;
    border-top-left-radius: 16px;
    border-top-right-radius: 16px;
    border-bottom: 1px solid #FB1C2E;
    background: radial-gradient(
        ellipse at left,
        #130348 10%,
        #07072C 100%
    );
    color: white;
    font-size: 1.2rem;
    font-weight: 600;
}

.BtnGuardar {
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 4px;
    padding: 4px 14px;
    background: radial-gradient(ellipse at center, #58B358 10%, #459B45 100%);
    border: 1px solid white;
    border-radius: 10px;
    color: white;
    font-size: 0.95rem;
    font-weight: 600;
    cursor: pointer;
}

.BtnGuardar .material-icons {
    font-size: 19px;
}

.BtnGuardar:hover:not(:disabled) {
    filter: brightness(1.1);
}

.BtnGuardar:disabled {
    opacity: 0.5;
    cursor: not-allowed;
}

.Acciones {
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 10px;
}

.BtnCerrar {
    display: flex;
    padding: 2px;
    border: none;
    border-radius: 6px;
    background: none;
    color: white;
    cursor: pointer;
}

.BtnCerrar:hover {
    background: rgba(255, 255, 255, 0.15);
}

.InvEdBody {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 12px 20px 16px;
}

.Fila {
    display: flex;
    flex-direction: row;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px 22px;
}

.Campo {
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 8px;
}

.Campo label {
    font-size: 0.95rem;
    font-weight: 600;
    color: #130348;
    white-space: nowrap;
}

.Control {
    padding: 4px 12px;
    border: 1px solid #130348;
    border-radius: 10px;
    background: white;
    color: #130348;
    font-size: 0.95rem;
    outline: none;
    box-sizing: border-box;
}

.Control:focus {
    box-shadow: 0 0 0 1px #130348;
}

select.Control {
    padding-right: 6px;
    cursor: pointer;
}

.Producto { width: 360px; }
.Codigo { width: 200px; }

.BtnConsultar {
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 4px;
    padding: 4px 16px;
    background: radial-gradient(ellipse at center, #130348 10%, #07072C 100%);
    border: 1px solid white;
    border-radius: 10px;
    color: white;
    font-size: 0.95rem;
    font-weight: 600;
    cursor: pointer;
}

.BtnConsultar .material-icons {
    font-size: 19px;
}

.BtnConsultar:hover {
    filter: brightness(1.3);
}

.Atributos {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding-top: 10px;
    border-top: 1px solid rgba(19, 3, 72, 0.15);
}

.AtributosTitulo {
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 10px;
    font-size: 1rem;
    font-weight: 700;
    color: #130348;
}

.Limpiar {
    border: none;
    background: none;
    color: #337AB7;
    font-size: 0.85rem;
    cursor: pointer;
}

.Limpiar:hover {
    text-decoration: underline;
}

.AtributosGrid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
    gap: 8px 28px;
}

.AtributosGrid .Campo label {
    width: 110px;
    font-weight: 500;
}

.AtributosGrid select {
    flex: 1;
    min-width: 0;
}

.AtributosGrid select.elegido {
    border-color: #FB1C2E;
    font-weight: 600;
}

.Estado {
    font-size: 0.85rem;
    color: #6C757D;
    font-style: italic;
}

.ErrorBusqueda {
    font-size: 0.85rem;
    font-weight: 600;
    color: #FB1C2E;
}
</style>

<template>
    <div class="InvEdFilt">
        <div class="InvEdHeader">
            <span>Edición de Inventario</span>
            <div class="Acciones">
                <button
                    class="BtnGuardar"
                    :disabled="!pendientes || guardando"
                    :title="pendientes ? '' : 'No hay cambios por guardar'"
                    data-cy="inv-guardar"
                    @click="$emit('guardar')"
                >
                    <span class="material-icons">save</span>
                    {{ guardando ? 'Guardando...' : pendientes ? `Guardar (${pendientes})` : 'Guardar' }}
                </button>
                <button v-if="cerrable" class="BtnCerrar" title="Cerrar" data-cy="inv-cerrar" @click="$emit('cerrar')">
                    <span class="material-icons">close</span>
                </button>
            </div>
        </div>

        <form class="InvEdBody" @submit.prevent="consultar">
            <div class="Fila">
                <div class="Campo">
                    <label for="inv-producto">Producto:</label>
                    <input id="inv-producto" v-model="producto" class="Control Producto" autocomplete="off" data-cy="inv-producto" />
                </div>
            </div>
            <div class="Fila">
                <div class="Campo">
                    <label for="inv-codigo">Código:</label>
                    <input id="inv-codigo" v-model="codigo" class="Control Codigo" autocomplete="off" data-cy="inv-codigo" />
                </div>
                <div class="Campo">
                    <label for="inv-estatus">Estatus:</label>
                    <select id="inv-estatus" v-model="estatus" class="Control" data-cy="inv-estatus">
                        <option :value="1">Activo</option>
                        <option :value="2">Inactivo</option>
                        <option :value="null">Todos</option>
                    </select>
                </div>
                <div class="Campo">
                    <label for="inv-sucursal">Sucursal:</label>
                    <select id="inv-sucursal" v-model="sucursalId" class="Control" data-cy="inv-sucursal">
                        <option :value="null">Todas</option>
                        <option v-for="s in sucursales" :key="s.id" :value="s.id">{{ s.sucursal }}</option>
                    </select>
                </div>
                <button type="submit" class="BtnConsultar" data-cy="inv-consultar">
                    <span class="material-icons">search</span>
                    Consultar
                </button>
                <span v-if="errorBusqueda" class="ErrorBusqueda" data-cy="inv-error-busqueda">{{ errorBusqueda }}</span>
            </div>

            <div class="Atributos">
                <div class="AtributosTitulo">
                    Atributos de Producto
                    <button v-if="Object.values(valores).some(v => v)" type="button" class="Limpiar" @click="limpiarAtributos">
                        Limpiar
                    </button>
                </div>
                <div v-if="errorCatalogos" class="Estado">{{ errorCatalogos }}</div>
                <div v-else-if="!atributos.length" class="Estado">Cargando atributos...</div>
                <div v-else class="AtributosGrid">
                    <div v-for="a in atributos" :key="a.id" class="Campo">
                        <label :for="`inv-atributo-${a.id}`">{{ a.atributo }}</label>
                        <select
                            :id="`inv-atributo-${a.id}`"
                            v-model="valores[a.id]"
                            class="Control"
                            :class="{ elegido: valores[a.id] }"
                            :data-cy="`inv-atributo-${a.id}`"
                        >
                            <option :value="null">Todos</option>
                            <option v-for="v in a.valores" :key="v.id" :value="v.id">{{ v.descripcion }}</option>
                        </select>
                    </div>
                </div>
            </div>
        </form>
    </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { getSucursales } from '../../../services/SucursalesServices'
import { AtributosService } from '../../../services/AtributosService'
import { AtributosValoresService } from '../../../services/AtributosValoresServices'

const props = defineProps({
    pendientes: { type: Number, default: 0 },
    guardando: { type: Boolean, default: false },
    // { id, nombre }: abre la pantalla ya consultando ese producto (desde el editor de productos)
    productoInicial: { type: Object, default: null },
    cerrable: { type: Boolean, default: false },
})

const emit = defineEmits(['consultar', 'guardar', 'cerrar'])

const producto = ref(props.productoInicial?.nombre ?? '')
const codigo = ref('')
const estatus = ref(props.productoInicial ? null : 1)
// esta pantalla consulta todas las sucursales, no solo la elegida en el encabezado
const sucursalId = ref(null)
const sucursales = ref([])
const atributos = ref([])
const valores = reactive({})
const errorCatalogos = ref(null)
const errorBusqueda = ref(null)

const limpiarAtributos = () => {
    Object.keys(valores).forEach(k => { valores[k] = null })
}

const consultar = () => {
    const elegidos = Object.values(valores).filter(Boolean)
    if (!producto.value.trim() && !codigo.value.trim() && !elegidos.length) {
        errorBusqueda.value = 'Indique el producto, el código o algún atributo para buscar'
        return
    }
    errorBusqueda.value = null
    // mientras no se cambie el nombre se consulta exactamente el producto inicial
    const productoId = props.productoInicial && producto.value === props.productoInicial.nombre
        ? props.productoInicial.id
        : null
    emit('consultar', {
        producto: productoId ? null : producto.value.trim() || null,
        producto_id: productoId,
        codigo: codigo.value.trim() || null,
        estatus: estatus.value,
        sucursal_id: sucursalId.value,
        valores: elegidos,
    })
}

onMounted(async () => {
    if (props.productoInicial) consultar()
    try {
        const [s, lista, todos] = await Promise.all([
            getSucursales(), AtributosService.getAll(), AtributosValoresService.getAll(),
        ])
        sucursales.value = s
        atributos.value = lista.map(a => ({
            ...a,
            valores: todos
                .filter(v => v.atributo_id === a.id)
                .sort((x, y) => x.descripcion.localeCompare(y.descripcion, 'es', { numeric: true })),
        }))
        atributos.value.forEach(a => { valores[a.id] = null })
    } catch (e) {
        errorCatalogos.value = e.message
    }
})
</script>
