import type { LadeProcessedMesswerteDto } from "@/api/client";
import type MessstelleOptions from "@/types/messstelle/MessstelleOptions";

import { MesswerteMessquerschnittControllerApi } from "@/api/client/apis";
import createBackendApiConfiguration from "@/api/util/BackendApiConfiguration";
import BaseUrlProvider from "@/api/util/BaseUrlProvider";
import { handleOpenApiError } from "@/api/util/OpenApiErrorHandler";
import MessstelleOptionsMapper from "@/types/messstelle/MessstelleOptionsMapper";

export default class LadeMessdatenService {
  private static readonly ENDPOINT = `${BaseUrlProvider.getBaseUrl()}/api/dave-backend-service`;
  private static readonly API = new MesswerteMessquerschnittControllerApi(
    createBackendApiConfiguration(this.ENDPOINT)
  );

  public static ladeMessdatenProcessed(
    messstelleId: string,
    options: MessstelleOptions
  ): Promise<LadeProcessedMesswerteDto> {
    const messstelleOptionsDTO = MessstelleOptionsMapper.toBackend(options);
    return handleOpenApiError(
      this.API.ladeMesswerteRaw({
        messstelleId,
        messstelleOptionsDto: messstelleOptionsDTO,
      }).then((response) => response.raw.json()),
      "Beim Laden der aufbreiteteten Messdaten ist ein Fehler aufgetreten."
    );
  }
}
