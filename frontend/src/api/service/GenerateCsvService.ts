import type { CsvDto, OptionsDto } from "@/api/client";
import type MessstelleOptions from "@/types/messstelle/MessstelleOptions";

import { GenerateCsvControllerApi } from "@/api/client/apis";
import createBackendApiConfiguration from "@/api/util/BackendApiConfiguration";
import BaseUrlProvider from "@/api/util/BaseUrlProvider";
import { handleOpenApiError } from "@/api/util/OpenApiErrorHandler";
import MessstelleOptionsMapper from "@/types/messstelle/MessstelleOptionsMapper";

export default class GenerateCsvService {
  private static readonly ENDPOINT = `${BaseUrlProvider.getBaseUrl()}/api/dave-backend-service`;
  private static readonly API = new GenerateCsvControllerApi(
    createBackendApiConfiguration(this.ENDPOINT)
  );

  public static generateCsv(
    zaehlungId: string,
    options: OptionsDto
  ): Promise<CsvDto> {
    return handleOpenApiError(
      this.API.generateCSVRaw({
        zaehlungId,
        optionsDto: options as OptionsDto,
      }).then((response) => response.raw.json()),
      "Beim Erzeugen der CSV ist ein Fehler aufgetreten."
    );
  }
  public static generateCsvMst(
    messstelleId: string,
    options: MessstelleOptions
  ): Promise<CsvDto> {
    const messstelleOptionsDTO = MessstelleOptionsMapper.toBackend(options);
    return handleOpenApiError(
      this.API.generateCSVMessstelleRaw({
        messstelleId,
        messstelleOptionsDto: messstelleOptionsDTO,
      }).then((response) => response.raw.json()),
      "Beim Erzeugen der CSV ist ein Fehler aufgetreten."
    );
  }
}
