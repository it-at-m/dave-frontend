import type {
  ErhebungsstelleKarteDto,
  SearchAndFilterOptionsDto as GeneratedSearchAndFilterOptionsDTO,
  SearchAndFilterOptionsDto,
  SucheComplexSuggestsDto,
} from "@/api/client";

import { SucheControllerApi } from "@/api/client/apis";
import createBackendApiConfiguration from "@/api/util/BackendApiConfiguration";
import BaseUrlProvider from "@/api/util/BaseUrlProvider";
import { handleOpenApiError } from "@/api/util/OpenApiErrorHandler";

export default class SucheService {
  private static readonly ENDPOINT = `${BaseUrlProvider.getBaseUrl()}/api/dave-backend-service`;
  private static readonly API = new SucheControllerApi(
    createBackendApiConfiguration(this.ENDPOINT)
  );

  static getSuggestions(
    query: string,
    searchAndFilterOptions: SearchAndFilterOptionsDto
  ): Promise<SucheComplexSuggestsDto> {
    return handleOpenApiError(
      this.API.suggestDatenportalRaw({
        query,
        searchAndFilterOptionsDto:
          searchAndFilterOptions as unknown as GeneratedSearchAndFilterOptionsDTO,
      }).then((response) => response.raw.json()),
      "Beim Lesen der Vorschläge ist ein Fehler aufgetreten."
    );
  }

  static searchErhebungsstelle(
    query: string,
    searchAndFilterOptions: SearchAndFilterOptionsDto
  ): Promise<Array<ErhebungsstelleKarteDto>> {
    return handleOpenApiError(
      this.API.searchErhebungsstellenForKarteDatenportalRaw({
        query,
        searchAndFilterOptionsDto:
          searchAndFilterOptions as unknown as GeneratedSearchAndFilterOptionsDTO,
      }).then((response) => response.raw.json()),
      "Beim Suchen von Zähl-/Messstellen ist ein Fehler aufgetreten."
    );
  }
}
