<style scoped>
.FilterPrinc {
    display: flex;
    flex-direction: column;
    width: 93%;
    background: radial-gradient(
        ellipse at center,
        #F0F0F0 10%,
        #BCBCBC 100%
    );
    border: 2px solid #FB1C2E;
    border-radius: 22px;
    /* visible: los menus desplegables deben poder salir del panel */
    overflow: visible;
    position: relative;
    z-index: 2;
    padding-bottom: 10px;
    gap: 10px;
    flex-shrink: 0;
}

.HeaderFilt {
    display: flex;
    flex-direction: row;
    padding: 5px 30px;
    width: 100%;
    border-top-left-radius: 20px;
    border-top-right-radius: 20px;
    background: radial-gradient(
        ellipse at center,
        #130348 10%,
        #07072C 100%
    );
    border-bottom: 1.5px solid #FB1C2E;
}

.HeaderFilt span {
    font-size: 1.5rem;
    font-weight: 600;
    color: white;
}

.FiltRow {
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    padding: 1px 30px;
    width: 100%;
}

.MinColmn {
    display: flex;
    flex-direction: column;
    justify-content: center;
    width: 40%;
    gap: 2px;
}

.MinColmn text {
    padding-left: 15px;
    font-size: 1.2rem;
    font-weight: 600;
    color: #130348;
}

.SelectBox {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 60%;
    padding: 5px 1rem;
    border: 2px solid #FB1C2E;
    border-radius: 15px;
    background: radial-gradient(
        ellipse at bottom,
        #F0F0F0 50%,
        #BCBCBC 150%
    );
    color: #130348;
    font-size: 1rem;
    cursor: pointer;
    box-sizing: border-box;
}

.SelectBox.placeholder {
    color: #999;
}

.AddBut {
    display: flex;
    flex-direction: row;
    justify-content: space-around;
    align-items: center;
    padding: 2px;
    width: 12%;
    background: radial-gradient(
        ellipse at center,
        #58B358 10%,
        #459B45 100%
    );
    border: 1px solid white;
    border-radius: 10px;
    cursor: pointer;
    font-size: 1rem;
    font-weight: 600;
    color: white;
}

.AddBut:hover {
    background: radial-gradient(
        ellipse at center,
        #F0F0F0 10%,
        #BCBCBC 100%
    );
    border: 1px solid #58B358;
    color: #58B358;
}

.CliBars {
    width: 60%;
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

.CliBars2 {
    width: 90%;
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

.itsec {
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: center;
    gap: 15px;
    width: 12%;
}

.itsec button {
    background-color: transparent;
    border: none;
    cursor: pointer;
    font-size:25px;
    color: #130348;
}

.itsec button:hover {
    color: #58B358;
}

.FogridAtrib {
    display: grid;
    grid-template-columns: 35% 5fr;
    align-items: start;
    row-gap: 15px;
    column-gap: 4%;
    width: 90%;
    margin-left: 30px;
    margin-top: 25px;
    margin-bottom: auto;
}

.FogridAtrib text{
    font-size: 1.2rem;
    font-weight: 600;
    color: #130348;
}

.SectBoxAt {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 90%;
    padding: 5px 1rem;
    border: 2px solid #FB1C2E;
    border-radius: 15px;
    background: radial-gradient(
        ellipse at bottom,
        #F0F0F0 50%,
        #BCBCBC 150%
    );
    color: #130348;
    font-size: 1rem;
    cursor: pointer;
    box-sizing: border-box;
}

.SectBoxAt.placeholder {
    color: #999;
}

.SectBoxAt.elegido {
    font-weight: 600;
    box-shadow: 0 0 0 1px #FB1C2E;
}

.AtribWrap {
    position: relative;
    width: 90%;
}

.AtribWrap .SectBoxAt {
    width: 100%;
}

.AtribMenu {
    position: absolute;
    top: 110%;
    left: 0;
    width: 100%;
    max-height: 240px;
    overflow-y: auto;
    background: white;
    border: 2px solid #FB1C2E;
    border-radius: 15px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    z-index: 100;
}

.AtribMenu .DropdownItem.activo {
    background-color: #F5F5F5;
    font-weight: 600;
}

.AtribBuscar {
    position: sticky;
    top: 0;
    padding: 6px;
    background: white;
    border-bottom: 1px solid #F0F0F0;
}

.AtribBuscar input {
    width: 100%;
    padding: 4px 10px;
    border: 1px solid #BCBCBC;
    border-radius: 10px;
    color: #130348;
    font-size: 0.9rem;
    outline: none;
    box-sizing: border-box;
}

.AtribEstado {
    grid-column: 1 / -1;
    color: #6C757D;
    font-style: italic;
}

.LimpiarAtrib {
    grid-column: 2;
    justify-self: start;
    border: none;
    background: none;
    color: #337AB7;
    font-size: 0.9rem;
    cursor: pointer;
}

.LimpiarAtrib:hover {
    text-decoration: underline;
}

.dropdown-enter-active,
.dropdown-leave-active {
    transition: all 0.4s ease;
    max-height: 600px;
    overflow: hidden;
}

.dropdown-enter-from,
.dropdown-leave-to {
    max-height: 0;
    opacity: 0;
}

.MinColmn {
    display: flex;
    flex-direction: column;
    justify-content: center;
    width: 40%;
    gap: 2px;
    position: relative;   /* ADD THIS */
}

.DropdownList {
    position: absolute;
    top: 100%;
    left: 0;
    width: 60%;
    margin-left: auto;
    margin-top: 4px;
    background: #F0F0F0;
    border: 2px solid #FB1C2E;
    border-radius: 12px;
    overflow: hidden;
    z-index: 10;
}

.DropdownItem {
    padding: 6px 1rem;
    font-size: 1rem;
    color: #130348;
    cursor: pointer;
}

.DropdownItem:hover {
    background: #BCBCBC;
}
</style>

<template>
    <head>
        <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined" rel="stylesheet">
    </head>
    <div class="FilterPrinc">
        <div class="HeaderFilt">
            <span>Editor de Productos</span>
        </div>
        <div class="FiltRow">
            <div class="MinColmn">
                <text>Mostrar</text>
                <div class="SelectBox" @click="toggleEstatusDropdown">
                    <span :class="{ placeholder: !estatusSeleccionado }">
                        {{ estatusSeleccionado?.label || 'Todos' }}
                    </span>
                    <span class="material-icons" style="font-size:20px;">arrow_drop_down</span>
                </div>
                <Transition name="dropdown">
                    <div v-if="mostrarEstatusDropdown" class="DropdownList">
                        <div
                            v-for="opcion in opcionesEstatus"
                            :key="opcion.id"
                            class="DropdownItem"
                            @click="seleccionarEstatus(opcion)"
                        >
                            {{ opcion.label }}
                        </div>
                    </div>
                </Transition>
            </div>
            <div class="MinColmn">
                <text># Resultados</text>
                <div class="SelectBox">
                    <span>
                        Solo Activos
                    </span>
                    <span class="material-icons" style="font-size:20px;">arrow_drop_down</span>
                </div>
            </div>

            <button class="AddBut" @click="$emit('abrirNuevoProd')">
                <span class="material-icons">add</span>
                <span>Agregar</span>
            </button>
        </div>
        <div class="FiltRow">
            <div class="MinColmn">
                <text>Codigo:</text>
                <input
                    type="text"
                    placeholder="Ingresar Codigo"
                    class="CliBars"
                    v-model="codigoQuery"
                    autocomplete="off"
                    @keyup.enter="buscar"
                    />
            </div>
            <div class="MinColmn">
                <text>Producto:</text>
                <input
                type="text"
                placeholder="Ingresar Producto"
                class="CliBars2"
                v-model="nombreQuery"
                autocomplete="off"
                @keyup.enter="buscar"
                />
            </div>
            <div class="itsec">
                <button @click="buscar">
                    <span class="material-icons">search</span>
                </button>
                <button @click="mostrarAtributos = !mostrarAtributos">
                    <span class="material-icons">menu</span>
                </button>
            </div>
        </div>

        <Transition name="dropdown">
            <div v-if="mostrarAtributos" ref="atributosRef" class="FogridAtrib" data-cy="editor-atributos">
                <div v-if="errorAtributos" class="AtribEstado">{{ errorAtributos }}</div>
                <div v-else-if="!atributos.length" class="AtribEstado">Cargando atributos...</div>
                <template v-for="a in atributos" v-else :key="a.id">
                    <text>{{ a.atributo }}</text>
                    <div class="AtribWrap">
                        <div
                            class="SectBoxAt"
                            :class="{ elegido: seleccion[a.id] }"
                            :data-cy="`editor-atributo-${a.id}`"
                            @click="toggleAtributo(a.id)"
                        >
                            <span>{{ etiquetaAtributo(a) }}</span>
                            <span class="material-icons" style="font-size:20px;">arrow_drop_down</span>
                        </div>
                        <div v-if="atributoAbierto === a.id" class="AtribMenu" :data-cy="`editor-atributo-${a.id}-opciones`">
                            <div v-if="a.valores.length > 8" class="AtribBuscar">
                                <input v-model="filtroValor" :placeholder="`Buscar ${a.atributo.toLowerCase()}`" autocomplete="off" />
                            </div>
                            <div
                                class="DropdownItem"
                                :class="{ activo: !seleccion[a.id] }"
                                @click="seleccionarValor(a.id, null)"
                            >Todos</div>
                            <div
                                v-for="v in valoresFiltrados(a)"
                                :key="v.id"
                                class="DropdownItem"
                                :class="{ activo: seleccion[a.id] === v.id }"
                                @click="seleccionarValor(a.id, v.id)"
                            >{{ v.descripcion }}</div>
                        </div>
                    </div>
                </template>
                <button
                    v-if="Object.values(seleccion).some(Boolean)"
                    class="LimpiarAtrib"
                    data-cy="editor-limpiar-atributos"
                    @click="limpiarAtributos"
                >Limpiar atributos</button>
            </div>
        </Transition>
    </div>
</template>

<script setup>
import { ref, reactive, onMounted, onBeforeUnmount } from 'vue'
import { AtributosService } from '../../../services/AtributosService'
import { AtributosValoresService } from '../../../services/AtributosValoresServices'

const emit = defineEmits(['abrirNuevoProd', 'buscar'])

const codigoQuery = ref('')
const nombreQuery = ref('')
const mostrarAtributos = ref(false)

const atributos = ref([])
const seleccion = reactive({})
const atributoAbierto = ref(null)
const filtroValor = ref('')
const errorAtributos = ref(null)
const atributosRef = ref(null)

const etiquetaAtributo = (a) => a.valores.find(v => v.id === seleccion[a.id])?.descripcion ?? 'Todos'

const valoresFiltrados = (a) => {
    const q = filtroValor.value.trim().toLowerCase()
    return q ? a.valores.filter(v => v.descripcion.toLowerCase().includes(q)) : a.valores
}

const toggleAtributo = (id) => {
    atributoAbierto.value = atributoAbierto.value === id ? null : id
    filtroValor.value = ''
}

const seleccionarValor = (atributoId, valorId) => {
    seleccion[atributoId] = valorId
    atributoAbierto.value = null
    buscar()
}

const limpiarAtributos = () => {
    Object.keys(seleccion).forEach(k => { seleccion[k] = null })
    buscar()
}

const cerrarAlClicFuera = (evento) => {
    if (atributoAbierto.value !== null && atributosRef.value && !atributosRef.value.contains(evento.target)) {
        atributoAbierto.value = null
    }
}

onMounted(async () => {
    document.addEventListener('click', cerrarAlClicFuera)
    try {
        const [lista, valores] = await Promise.all([AtributosService.getAll(), AtributosValoresService.getAll()])
        atributos.value = lista.map(a => ({
            ...a,
            valores: valores
                .filter(v => v.atributo_id === a.id)
                .sort((x, y) => x.descripcion.localeCompare(y.descripcion, 'es', { numeric: true })),
        }))
        atributos.value.forEach(a => { seleccion[a.id] = null })
    } catch (e) {
        errorAtributos.value = `No se pudieron cargar los atributos: ${e.message}`
    }
})

onBeforeUnmount(() => document.removeEventListener('click', cerrarAlClicFuera))

const opcionesEstatus = [
    { id: 1, label: 'Activo' },
    { id: 2, label: 'Inactivo' }
]
const estatusSeleccionado = ref(null)
const mostrarEstatusDropdown = ref(false)

const toggleEstatusDropdown = () => {
    mostrarEstatusDropdown.value = !mostrarEstatusDropdown.value
}

const seleccionarEstatus = (opcion) => {
    estatusSeleccionado.value = estatusSeleccionado.value?.id === opcion.id ? null : opcion
    mostrarEstatusDropdown.value = false
    buscar()
}

const buscar = () => {
    emit('buscar', {
        codigo: codigoQuery.value.trim() || null,
        nombre: nombreQuery.value.trim() || null,
        estatus: estatusSeleccionado.value?.id ?? null,
        valores: Object.values(seleccion).filter(Boolean),
    })
}
</script>