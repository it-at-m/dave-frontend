import type {
  AuffaelligeTageDto,
  ValidateZeitraumAndTagestypForMessstelleDto as GeneratedValidateZeitraumAndTagestypForMessstelleDTO,
  ValidatedZeitraumAndTagestypDto,
  ValidateZeitraumAndTagestypForMessstelleDto,
} from "@/api/client";

import { MessstelleOptionsmenuControllerApi } from "@/api/client/apis";
import createBackendApiConfiguration from "@/api/util/BackendApiConfiguration";
import BaseUrlProvider from "@/api/util/BaseUrlProvider";
import { handleOpenApiError } from "@/api/util/OpenApiErrorHandler";

export default class MessstelleOptionsmenuService {
  private static readonly ENDPOINT = `${BaseUrlProvider.getBaseUrl()}/api/dave-backend-service`;
  private static readonly API = new MessstelleOptionsmenuControllerApi(
    createBackendApiConfiguration(this.ENDPOINT)
  );

  static getAuffaelligeTage(mstId: string): Promise<AuffaelligeTageDto> {
    return handleOpenApiError(
      this.API.getAuffaelligeTageRaw({ mstId }).then((response) =>
        response.raw.json()
      ),
      "Beim Laden der auffälligen Tage ist ein Fehler aufgetreten."
    );
  }

  static validateZeitraumAndTagestyp(
    data: ValidateZeitraumAndTagestypForMessstelleDto
  ): Promise<ValidatedZeitraumAndTagestypDto> {
    return handleOpenApiError(
      this.API.validateZeitraumAndTagestypRaw({
        validateZeitraumAndTagestypForMessstelleDto:
          data as unknown as GeneratedValidateZeitraumAndTagestypForMessstelleDTO,
      }).then((response) => response.raw.json()),
      "Beim Validieren des Zeitraums und Tagestyps ist ein Fehler aufgetreten."
    );
  }
}
