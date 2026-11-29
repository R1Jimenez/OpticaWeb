<style scoped>
.InvEdPrincipal {
    display: flex;
    flex-direction: column;
    align-items: center;
    height: 100vh;
    width: 100%;
    padding: .5%;
    padding-top: 1%;
    padding-bottom: 0%;
    gap: 1.5%;
}

.InvEdContenido {
    display: flex;
    flex-direction: row;
    width: 100%;
    height: 100%;
    overflow: hidden;
    min-height: 0;
}

.InvEdUsages {
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 100%;
    height: 100%;
    min-height: 0;
    margin-top: 1%;
    gap: 1.5%;
    overflow-y: auto;
    overflow-x: hidden;
    scroll-behavior: smooth;
    scrollbar-width: thin;
    scrollbar-color: #130348 #F0F0F0;
    padding-bottom: 1%;
    box-sizing: border-box;
}

/* padding-bottom no se respeta al final de un contenedor flex con scroll */
.InvEdUsages::after {
    content: '';
    flex-shrink: 0;
    height: 20px;
}
</style>

<template>
    <div class="InvEdPrincipal">
        <Header />
        <div class="InvEdContenido">
            <NavBar />
            <div class="InvEdUsages">
                <InvEdFilt
                    :pendientes="tablaRef?.pendientes ?? 0"
                    :guardando="tablaRef?.guardando ?? false"
                    @consultar="consultar"
                    @guardar="tablaRef?.guardar()"
                />
                <InvEdTabla v-if="filtros" ref="tablaRef" :filtros="filtros" />
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref } from 'vue'
import { onBeforeRouteLeave } from 'vue-router'
import Header from '../../components/Header.vue'
import NavBar from '../../components/NavBar.vue'
import InvEdFilt from '../../components/alm/edicioninv/InvEdFilt.vue'
import InvEdTabla from '../../components/alm/edicioninv/InvEdTabla.vue'

const tablaRef = ref(null)
const filtros = ref(null)

const hayCambios = () => (tablaRef.value?.pendientes ?? 0) > 0

const consultar = (nuevos) => {
    if (hayCambios()) {
        if (!confirm(`Hay ${tablaRef.value.pendientes} cambio(s) sin guardar. ¿Descartarlos y consultar de nuevo?`)) return
        tablaRef.value.descartarCambios()
    }
    filtros.value = nuevos
}

onBeforeRouteLeave(() => {
    if (hayCambios()) {
        return confirm(`Hay ${tablaRef.value.pendientes} cambio(s) sin guardar. ¿Salir de todos modos?`)
    }
})
</script>
