import type { BearbeiteKnotenarmDto } from "@/api/client";

export default interface KnotenarmVerbindungen {
  knotenarm: BearbeiteKnotenarmDto;
  moeglicheVerbindungen: Array<BearbeiteKnotenarmDto>;
  moeglicheVerbindungenIds: Array<number>;
}
