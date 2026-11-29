<style scoped>
.EdPrinc {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    width: 93%;
    background: radial-gradient(
        ellipse at center,
        #F0F0F0 50%,
        #BCBCBC 100%
    );
    border: 2px solid #FB1C2E;
    border-radius: 22px;
    /* visible: los menus desplegables deben poder salir del recuadro */
    overflow: visible;
    position: relative;
    z-index: 2;
    padding: 1%;
    gap: 15px;
}

.EdRow {
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: space-around;
    width: 100%;
}

.EdRow text {
    font-size: 1.2rem;
    font-weight: 600;
    color: #130348;
}

.bar {
    width: 60%;
    padding: 0.2rem 0.2rem 0.2rem 1rem;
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

.BoxSelect {
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: space-around;
    width: 10%;
    background: radial-gradient(
        ellipse at center,
        #F0F0F0 50%,
        #BCBCBC 100%
    );
    border: 1px solid #130348;
    border-radius: 15px;
}

.barr {
    width: 16%;
    padding: 0.2rem 0.2rem 0.2rem 1rem;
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

.SelectWrap {
    position: relative;
    width: 10%;
}

.SelectWrap .BoxSelect {
    width: 100%;
    cursor: pointer;
}

.Menu {
    position: absolute;
    top: 110%;
    left: 0;
    min-width: 100%;
    background: #F0F0F0;
    border: 2px solid #FB1C2E;
    border-radius: 12px;
    overflow: hidden;
    z-index: 10;
}

.MenuItem {
    padding: 6px 1rem;
    font-size: 1rem;
    color: #130348;
    white-space: nowrap;
    cursor: pointer;
}

.MenuItem:hover {
    background: #BCBCBC;
}

.MenuItem.activo {
    font-weight: 600;
}
</style>

<template>
    <head>
        <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined" rel="stylesheet">
    </head>
    <div ref="raiz" class="EdPrinc">
        <div class="EdRow">
            <text>
                Nombre: 
            </text>
            <input
                v-model="filtros.nombre"
                class="bar"
                placeholder="Ingresar Nombre"
                autocomplete="off"
                data-cy="filtro-nombre"
            />
            <text>
                Tipo: 
            </text>
            <div class="SelectWrap">
                <div class="BoxSelect" data-cy="filtro-tipo" @click="alternar('tipo')">
                    <text>
                        {{ etiqueta(OPCIONES_TIPO, filtros.tipo) }}
                    </text>
                    <span class="material-icons" style="color:#130348; font-size:25px;">arrow_drop_down</span>
                </div>
                <div v-if="menuAbierto === 'tipo'" class="Menu">
                    <div
                        v-for="o in OPCIONES_TIPO"
                        :key="o.valor"
                        class="MenuItem"
                        :class="{ activo: filtros.tipo === o.valor }"
                        @click="elegir('tipo', o.valor)"
                    >{{ o.etiqueta }}</div>
                </div>
            </div>
        </div>
        <div class="EdRow">
            <text>
                Descuento(%):
            </text>
            <input
                v-model="filtros.descuento"
                class="barr"
                type="number"
                min="0"
                max="100"
                placeholder="Ingresar Descuento"
                data-cy="filtro-descuento"
            />
            <text>
                Desc. Vendedor(%):
            </text>
            <input
                v-model="filtros.descuentoVendedor"
                class="barr"
                type="number"
                min="0"
                max="100"
                placeholder="Ingresar Descuento"
                data-cy="filtro-descuento-vendedor"
            />
            <text>
                Estatus: 
            </text>
            <div class="SelectWrap">
                <div class="BoxSelect" data-cy="filtro-estatus" @click="alternar('estatus')">
                    <text>
                        {{ etiqueta(OPCIONES_ESTATUS, filtros.estatus) }}
                    </text>
                    <span class="material-icons" style="color:#130348; font-size:25px;">arrow_drop_down</span>
                </div>
                <div v-if="menuAbierto === 'estatus'" class="Menu">
                    <div
                        v-for="o in OPCIONES_ESTATUS"
                        :key="o.valor"
                        class="MenuItem"
                        :class="{ activo: filtros.estatus === o.valor }"
                        @click="elegir('estatus', o.valor)"
                    >{{ o.etiqueta }}</div>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'

// { nombre, tipo, descuento, descuentoVendedor, estatus }; la tabla filtra al cambiar cualquiera
const filtros = defineModel({ type: Object, required: true })

const OPCIONES_TIPO = [
    { valor: 'todas', etiqueta: 'Todas' },
    { valor: 'acumulativas', etiqueta: 'Acumulativas' },
    { valor: 'no_acumulativas', etiqueta: 'No acumulativas' },
]
const OPCIONES_ESTATUS = [
    { valor: 'vigentes', etiqueta: 'Vigentes' },
    { valor: 'programadas', etiqueta: 'Programadas' },
    { valor: 'vencidas', etiqueta: 'Vencidas' },
    { valor: 'inactivas', etiqueta: 'Dadas de baja' },
    { valor: 'todas', etiqueta: 'Todas' },
]

const menuAbierto = ref(null)
const raiz = ref(null)

const etiqueta = (opciones, valor) => opciones.find(o => o.valor === valor)?.etiqueta ?? opciones[0].etiqueta

const alternar = (menu) => {
    menuAbierto.value = menuAbierto.value === menu ? null : menu
}

const elegir = (campo, valor) => {
    filtros.value[campo] = valor
    menuAbierto.value = null
}

const cerrarAlClicFuera = (evento) => {
    if (menuAbierto.value && !raiz.value?.contains(evento.target)) menuAbierto.value = null
}

onMounted(() => document.addEventListener('click', cerrarAlClicFuera))
onBeforeUnmount(() => document.removeEventListener('click', cerrarAlClicFuera))
</script>