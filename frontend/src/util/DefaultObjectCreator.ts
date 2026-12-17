import type {
  BelastungsplanMessquerschnitteDto,
  GebietseinheitenDto,
  LadeMesswerteListenausgabeDto,
  LadeProcessedMesswerteDto,
  MapConfigurationDto,
  ReadMessstelleInfoDto,
  TenantConfigurationDto,
  ZaehlstelleConfigurationDto,
} from "@/api/client";
import type { ConfigurationDto } from "@/api/client/models/ConfigurationDto";
import type { FahrzeugOptionsDto } from "@/api/client/models/FahrzeugOptionsDto";
import type { InfoMessageDto } from "@/api/client/models/InfoMessageDto";
import type { LadeZaehldatenHeatmapDto } from "@/api/client/models/LadeZaehldatenHeatmapDto";
import type { LadeZaehldatenStepLineDto } from "@/api/client/models/LadeZaehldatenStepLineDto";
import type { LadeZaehldatenTableDto } from "@/api/client/models/LadeZaehldatenTableDto";
import type { LeseZaehlstelleDto } from "@/api/client/models/LeseZaehlstelleDto";
import type { LeseZaehlungDto } from "@/api/client/models/LeseZaehlungDto";
import type { SearchAndFilterOptionsDto } from "@/api/client/models/SearchAndFilterOptionsDto";
import type { ZaehlstelleKarteDto } from "@/api/client/models/ZaehlstelleKarteDto";
import type { ZaehlstelleTooltipDto } from "@/api/client/models/ZaehlstelleTooltipDto";
import type { ZeitauswahlDto } from "@/api/client/models/ZeitauswahlDto";
import type MessstelleAuswertungOptions from "@/types/messstelle/auswertung/MessstelleAuswertungOptions";
import type Messfaehigkeit from "@/types/messstelle/Messfaehigkeit";
import type MessstelleOptions from "@/types/messstelle/MessstelleOptions";
import type LadeZaehlung from "@/types/zaehlung/LadeZaehlung";
import type Options from "@/types/zaehlung/Options";
import type { StartEndeUhrzeitIntervalls } from "@/types/zaehlung/StartEndeUhrzeitIntervalls";
import type Verkehrsbeziehungen from "@/types/zaehlung/Verkehrsbeziehungen";

import {
  Fahrzeugklasse,
  Wetter,
  Zaehlart,
  ZaehldatenIntervall,
  Zaehldauer,
} from "@/api/client";
import { Rounding } from "@/api/client/models/Rounding";
import { TagesTyp } from "@/api/client/models/TagesTyp";
import { Verkehrsart } from "@/api/client/models/Verkehrsart";
import { Zeitblock } from "@/api/client/models/Zeitblock";
import StartAndEndDate from "@/types/common/StartAndEndDate";
import Quelle from "@/types/enum/Quelle";
import Zeitauswahl from "@/types/enum/Zeitauswahl";
import Suggest from "@/types/suche/Suggest";

export default class DefaultObjectCreator {
  public static createDefaultZaehlstelleKarte(): ZaehlstelleKarteDto {
    return {
      fachId: "",
      type: "",
      id: "",
      letzteZaehlungId: "",
      tooltip: {} as ZaehlstelleTooltipDto,
      latitude: 0,
      longitude: 0,
      zaehlartenKarte: new Set(),
      sichtbarDatenportal: true,
    };
  }

  public static createDefaultSuggestion(): Suggest {
    return {
      text: "",
      type: "",
      zaehlstelleId: "",
      zaehlungId: "",
      mstId: "",
      props: {},
    };
  }

  public static createDefaultStartEndeUhrzeitIntervalls(): StartEndeUhrzeitIntervalls {
    return {
      startUhrzeitIntervalls: "",
      endeUhrzeitIntervalls: "",
    };
  }

  public static createDefaultReadMessstelleInfoDTO(): ReadMessstelleInfoDto {
    return {
      id: "",
      mstId: "",
      standort: "",
      stadtbezirkNummer: 0,
      fahrzeugklasse: Fahrzeugklasse.SummeKfz,
      detektierteVerkehrsart: Verkehrsart.Kfz,
      hersteller: "",
      longitude: 0,
      latitude: 0,
      datumLetztePlausibleMessung: new Date(),
      realisierungsdatum: new Date(),
      abbaudatum: new Date(),
      kommentar: "",
      messquerschnitte: [],
      messfaehigkeiten: [],
      lageplanVorhanden: false,
    };
  }

  public static createDefaultFahrzeugOptions(): FahrzeugOptionsDto {
    return {
      kraftfahrzeugverkehr: false,
      schwerverkehr: false,
      gueterverkehr: false,
      schwerverkehrsanteilProzent: false,
      gueterverkehrsanteilProzent: false,
      radverkehr: false,
      fussverkehr: false,
      lastkraftwagen: false,
      lastzuege: false,
      busse: false,
      kraftraeder: false,
      personenkraftwagen: false,
      lieferwagen: false,
    } as FahrzeugOptionsDto;
  }

  public static createDefaultMessstelleOptions(): MessstelleOptions {
    return {
      blackPrintMode: false,
      blocksumme: true,
      ganglinieYAchse1MaxValue: null,
      ganglinieYAchse2MaxValue: null,
      spitzenstunde: true,
      stundensumme: true,
      tagessumme: true,
      rounding: Rounding.None,
      fahrzeuge: this.createDefaultFahrzeugOptions(),
      intervall: "" as ZaehldatenIntervall,
      messquerschnittIds: [],
      tagesTyp: TagesTyp.Unspecified,
      zeitauswahl: "",
      zeitblock: "",
      zeitraumStartAndEndDate: new StartAndEndDate(undefined, undefined),
      zeitraum: [],
    };
  }

  public static createDefaultMessstelleAuswertungOptions(): MessstelleAuswertungOptions {
    return {
      jahre: [],
      tagesTyp: "" as TagesTyp,
      zeitraumCategorie: "",
      zeitraum: [],
      messstelleAuswertungIds: [],
      fahrzeuge: {
        kraftfahrzeugverkehr: false,
        schwerverkehr: false,
        gueterverkehr: false,
        schwerverkehrsanteilProzent: false,
        gueterverkehrsanteilProzent: false,
        radverkehr: false,
        fussverkehr: false,
        lastkraftwagen: false,
        lastzuege: false,
        busse: false,
        kraftraeder: false,
        personenkraftwagen: false,
        lieferwagen: false,
      } as FahrzeugOptionsDto,
      verfuegbareVerkehrsarten: [],
    };
  }

  public static createDefaultZaehlstelleHeaderDTO(): LeseZaehlstelleDto {
    return {
      id: "",
      nummer: "",
      name: "",
      stadtbezirkNummer: 0,
      lat: 0,
      lng: 0,
      zaehlungen: [] as Array<LeseZaehlungDto>,
      kommentar: "",
    };
  }

  public static createDefaultInfoMessageDto(): InfoMessageDto {
    return {
      content: "",
      gueltig: false,
      id: "",
      gueltigVon: new Date(),
      gueltigBis: new Date(),
      aktiv: false,
    };
  }

  public static createDefaultLadeZaehlungDto(): LadeZaehlung {
    return {
      datum: "",
      jahr: "",
      monat: "",
      jahreszeit: "",
      zaehlart: "",
      lat: "",
      lng: "",
      tagesTyp: "",
      projektNummer: "",
      projektName: "",
      kreuzungsname: "",
      sonderzaehlung: false,
      kreisverkehr: false,
      zaehlsituation: "",
      zaehlsituationErweitert: "",
      zaehlIntervall: "",
      wetter: Wetter.NoInformation,
      zaehldauer: Zaehldauer.Sonstige,
      quelle: Quelle.MANUALLY,
      schulZeiten: "",
      kommentar: "",
      knotenarme: [],
      verkehrsbeziehungen: [],
      auswaehlbareVerkehrsbeziehungen: {} as Verkehrsbeziehungen,
      zeitauswahl: {} as ZeitauswahlDto,
      kategorien: [],
      pkwEinheit: [],
      id: "",
      entityVersion: 0,
      createdTime: "",
      laengsverkehr: [],
      querungsverkehr: [],
    };
  }

  public static createDefaultZaehlstelleOptionsDto(): Options {
    return {
      beideRichtungen: false,
      vergleichszaehlungsId: null,
      zaehldauer: Zaehldauer.Dauer24Stunden,
      intervall: ZaehldatenIntervall.StundeViertel,
      zeitblock: Zeitblock.Zb0024,
      zeitauswahl: Zeitauswahl.TAGESWERT,
      kraftfahrzeugverkehr: false,
      schwerverkehr: false,
      gueterverkehr: false,
      schwerverkehrsanteilProzent: false,
      gueterverkehrsanteilProzent: false,
      radverkehr: false,
      fussverkehr: false,
      lastkraftwagen: false,
      lastzuege: false,
      busse: false,
      kraftraeder: false,
      personenkraftwagen: false,
      pkwEinheiten: false,
      stundensumme: true,
      blocksumme: true,
      tagessumme: true,
      spitzenstunde: true,
      spitzenstundeKfz: true,
      spitzenstundeRad: false,
      spitzenstundeFuss: false,
      mittelwert: false,
      beschriftung: false,
      datentabelle: false,
      fahrzeugklassenStapeln: false,
      rounding: Rounding.None,
      differenzdatenDarstellen: false,
      vonKnotenarm: null,
      // Setzen aller möglichen Knotenarme als Defaultwert da "vonKnotenarm" gleich "null"
      vonIds: [1, 2, 3, 4, 5, 6, 7, 8],
      nachKnotenarm: null,
      // Setzen aller möglichen Knotenarme als Defaultwert da "nachKnotenarm" gleich "null"
      nachIds: [1, 2, 3, 4, 5, 6, 7, 8],
      blackPrintMode: false,
      ganglinieYAchse1MaxValue: null,
      ganglinieYAchse2MaxValue: null,
      idVergleichszaehlungZeitreihe: null,
      zeitreiheGesamt: false,
      chosenLaengsverkehre: [],
      chosenQuerungsverkehre: [],
      chosenVerkehrsbeziehungen: [],
    };
  }

  public static createDefaultMessfaehigkeitDTO(): Messfaehigkeit {
    return {
      fahrzeugklasse: Fahrzeugklasse.AchtPlusEins,
      gueltigAb: "",
      gueltigBis: "",
      intervall: ZaehldatenIntervall.StundeViertelEingeschraenkt,
    } as Messfaehigkeit;
  }

  public static createDefaultBelastungsplanMessquerschnitteDTO(): BelastungsplanMessquerschnitteDto {
    return {
      ladeBelastungsplanMessquerschnittDataDTOList: [],
      strassenname: "",
      stadtbezirkNummer: 0,
      mstId: "",
      totalKfz: 0,
      totalSv: 0,
      totalGv: 0,
      totalRad: 0,
      totalPercentSv: 0,
      totalPercentGv: 0,
      startUhrzeitSpitzenstunde: "",
      endeUhrzeitSpitzenstunde: "",
    } as BelastungsplanMessquerschnitteDto;
  }

  public static createDefaultLadeZaehldatenSteplineDTO(): LadeZaehldatenStepLineDto {
    return {
      legend: [],
      rangeMax: 0,
      rangeMaxPercent: 0,
      xaxisDataFirstChart: [],
      seriesEntriesFirstChart: [],
    } as LadeZaehldatenStepLineDto;
  }

  public static createDefaultLadeZaehldatenHeatmapDTO(): LadeZaehldatenHeatmapDto {
    return {
      legend: [],
      rangeMin: 0,
      rangeMax: 0,
      xaxisDataFirstChart: [],
      seriesEntriesFirstChart: [],
    } as LadeZaehldatenHeatmapDto;
  }

  public static createDefaultSearchAndFilterOptionsDTO(): SearchAndFilterOptionsDto {
    return {
      searchInZaehlstellen: true,
      searchInMessstellen: true,
      kreisverkehr: false,
      sonderzaehlung: false,
      zaehlarten: null as Array<Zaehlart> | null,
      zaehldauern: null as Array<Zaehldauer> | null,
      stadtbezirkNummern: null as Array<number> | null,
      zaehldatumVon: null as Date | null,
      zaehldatumBis: null as Date | null,
      zaehlJahreszeiten: null as Array<string> | null,
      zaehlMonate: null as Array<number> | null,
      tagesTypen: null as Array<TagesTyp> | null,
      wetter: null as Array<Wetter> | null,
      verkehrsarten: null as Array<Verkehrsart> | null,
      fahrzeugklassen: null as Array<Fahrzeugklasse> | null,
      messstelleVerkehrsart: [Verkehrsart.Kfz, Verkehrsart.Rad],
    } as SearchAndFilterOptionsDto;
  }

  public static createDefaultConfigurationDTO(): ConfigurationDto {
    return {
      zaehlstelle: this.createDefaultZaehlstelleConfigurationDTO(),
      tenant: this.createDefaultTenantConfigurationDTO(),
    };
  }

  public static createDefaultZaehlstelleConfigurationDTO(): ZaehlstelleConfigurationDto {
    return {
      automaticNumberAssignment: true,
    };
  }

  public static createDefaultMapConfigurationDTO(): MapConfigurationDto {
    return {
      // München Zentrum
      lat: "48.137227",
      lng: "11.575517",
      zoom: 12,
      baseLayers: [],
      overlayLayers: [],
    };
  }

  public static createDefaultLadeZaehldatenTableDTO(): LadeZaehldatenTableDto {
    return { zaehldaten: [] } as LadeZaehldatenTableDto;
  }

  public static createDefaultTenantConfigurationDTO(): TenantConfigurationDto {
    return {
      datenportalHeader: "Datenportal",
      mapConfiguration: this.createDefaultMapConfigurationDTO(),
    };
  }

  public static createDefaultLadeProcessedMessdatenDTO(): LadeProcessedMesswerteDto {
    return {
      zaehldatenTable:
        this.createDefaultLadeZaehldatenTableDTO() as unknown as LadeMesswerteListenausgabeDto,
      zaehldatenStepline: this.createDefaultLadeZaehldatenSteplineDTO(),
      zaehldatenHeatmap: this.createDefaultLadeZaehldatenHeatmapDTO(),
      belastungsplanMessquerschnitte:
        this.createDefaultBelastungsplanMessquerschnitteDTO(),
      requestedMeasuringDays: -1,
      includedMeasuringDays: -1,
      tagesTyp: TagesTyp.Unspecified,
    } as LadeProcessedMesswerteDto;
  }

  public static createDefaultGebietseinheitenDTO(): GebietseinheitenDto {
    return {
      stadtbezirke: [],
      stadtbezirksviertel: [],
    };
  }
}
