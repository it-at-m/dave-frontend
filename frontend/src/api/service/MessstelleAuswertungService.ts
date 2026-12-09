import type {
  AuswertungMessstelleWithFileDto,
  MessstelleAuswertungDto,
} from "@/api/client";
import type MessstelleAuswertungOptions from "@/types/messstelle/auswertung/MessstelleAuswertungOptions";

import { AuswertungControllerApi } from "@/api/client/apis";
import createBackendApiConfiguration from "@/api/util/BackendApiConfiguration";
import BaseUrlProvider from "@/api/util/BaseUrlProvider";
import { handleOpenApiError } from "@/api/util/OpenApiErrorHandler";
import { MessstelleAuswertungOptionsMapper } from "@/types/messstelle/auswertung/MessstelleAuswertungOptionsMapper";

export default class MessstelleAuswertungService {
  private static readonly ENDPOINT = `${BaseUrlProvider.getBaseUrl()}/api/dave-backend-service`;
  private static readonly API = new AuswertungControllerApi(
    createBackendApiConfiguration(this.ENDPOINT)
  );

  static getAllVisibleMessstellen(): Promise<Array<MessstelleAuswertungDto>> {
    return handleOpenApiError(
      this.API.getAllVisibleMessstellenRaw().then((response) =>
        response.raw.json()
      ),
      "Beim Laden der Messstellen ist ein Fehler aufgetreten."
    );
  }
  static generate(
    options: MessstelleAuswertungOptions
  ): Promise<AuswertungMessstelleWithFileDto> {
    const messstelleAuswertungOptionsDTO =
      MessstelleAuswertungOptionsMapper.toBackend(options);
    return handleOpenApiError(
      this.API.getAuswertungMessstelleRaw({
        messstelleAuswertungOptionsDto: messstelleAuswertungOptionsDTO,
      }).then((response) => response.raw.json()),
      "Beim Laden der Auswertung ist ein Fehler aufgetreten."
    );
  }
}
