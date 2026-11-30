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
    <span class="text-caption"
      >Stadtbezirk
      {{
        stadtbezirkNummer
          ? ` ${stadtbezirkNummer}, ${stadtbezirkStore.getStadtbezirkName(stadtbezirkNummer)}`
          : ": keine Angabe"
      }}</span
    >
  </v-sheet>
</template>
<script setup lang="ts">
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

withDefaults(defineProps<Props>(), {
  nummer: "",
  kreuzungsname: "",
  stadtbezirkNummer: undefined,
});
const stadtbezirkStore = useStadtbezirkStore();
</script>
