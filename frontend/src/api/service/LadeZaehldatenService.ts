import type { LadeProcessedZaehldatenDto, OptionsDto } from "@/api/client";

import { LadeZaehldatenControllerApi } from "@/api/client/apis";
import createBackendApiConfiguration from "@/api/util/BackendApiConfiguration";
import BaseUrlProvider from "@/api/util/BaseUrlProvider";
import { handleOpenApiError } from "@/api/util/OpenApiErrorHandler";

export default class {
  private static readonly ENDPOINT = `${BaseUrlProvider.getBaseUrl()}/api/dave-backend-service`;
  private static readonly API = new LadeZaehldatenControllerApi(
    createBackendApiConfiguration(this.ENDPOINT)
  );

  public static async ladeZaehldatenProcessed(
    zaehlungId: string,
    options: OptionsDto
  ): Promise<LadeProcessedZaehldatenDto> {
    return handleOpenApiError(
      this.API.ladeZaehldatenProcessed({ zaehlungId, optionsDto: options }),
      "Beim Laden der aufbereiteten Zähldaten ist ein Fehler aufgetreten."
    );
  }
}
