<template>
  <v-sheet
    width="100%"
    :height="height"
    :min-height="minheight"
    color="transparent"
    class="pa-4"
  >
    <span class="text-caption">Zählstelle</span><br />
    <span class="text-h5">{{ nummer }}</span
    ><br /><br />
    <div class="text-caption text-truncate">{{ kreuzungsname }}</div>
    <span class="text-caption">Stadtbezirk{{ stadtbezirkInfo }}</span>
  </v-sheet>
</template>
<script setup lang="ts">
import { computed } from "vue";

import { useStadtbezirkStore } from "@/store/StadtbezirkStore";

/**
 * Basisinformationen zur Zählstelle
 */
interface Props {
  height: string;
  minheight: string;
  nummer?: string;
  kreuzungsname?: string;
  stadtbezirkNummer?: number;
}

const props = withDefaults(defineProps<Props>(), {
  nummer: "",
  kreuzungsname: "",
  stadtbezirkNummer: undefined,
});

const stadtbezirkInfo = computed(() => {
  return props.stadtbezirkNummer
    ? ` ${props.stadtbezirkNummer}, ${useStadtbezirkStore().getStadtbezirkName(props.stadtbezirkNummer)}`
    : ": keine Angabe";
});
</script>
