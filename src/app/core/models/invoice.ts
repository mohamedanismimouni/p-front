export type InvoicePhase = 'traite' | 'a_traiter' | 'renvoye';

export interface Invoice {
  id: string;
  numeroFacture: string;
  numeroDepense: string;
  numeroDossier: string;
  nomFournisseur: string;
  montantHT: number;
  montantTVA: number;
  montantTTC: number;
  phase: InvoicePhase;
}

export interface InvoiceDetail extends Invoice {
  activite: string;
  serviceDestinataire: string;
  gestionnaire: string;
  codeProduit: string;
  numeroDossierAvenant: string;
  numeroChantierAvenant: string;
  numeroDepenseSituation: string;
  nomMarche: string;
  dateReception: string;
  dateFacture: string;
  dateExigibilite: string;
  commentaires?: InvoiceComment[];
  historique?: InvoiceHistory[];
}

export interface InvoiceComment {
  date: string;
  gestionnaire: string;
  commentaire: string;
}

export interface InvoiceHistory {
  id: number;
  evenement: string;
  message: string;
  dateTraitement: string;
  codeRetour: number;
}

export interface PhaseInfo {
  label: string;
  variant: 'success' | 'pending' | 'error' | 'default';
}

export function getPhaseInfo(phase: InvoicePhase): PhaseInfo {
  switch (phase) {
    case 'traite':
      return { label: 'Traité', variant: 'success' };
    case 'a_traiter':
      return { label: 'À traiter', variant: 'pending' };
    case 'renvoye':
      return { label: 'Renvoyé', variant: 'error' };
    default:
      return { label: phase, variant: 'default' };
  }
}