import { Injectable, signal, computed } from '@angular/core';
import { Invoice, InvoiceComment, InvoiceDetail, InvoiceHistory } from '../models/invoice';

@Injectable({
  providedIn: 'root'
})
export class InvoiceService {
  private invoicesSignal = signal<Invoice[]>(this.getMockInvoices());
  
  readonly invoices = computed(() => this.invoicesSignal());
  
  private getMockInvoices(): Invoice[] {
    return [
      {
        id: '1',
        numeroFacture: 'F20251980991',
        numeroDepense: '(Aucun)',
        numeroDossier: '(Aucun)',
        nomFournisseur: 'DOCAPOSTE',
        montantHT: 100.0,
        montantTVA: 5.5,
        montantTTC: 105.5,
        phase: 'traite',
      },
      {
        id: '2',
        numeroFacture: 'F20251990995',
        numeroDepense: '(Aucun)',
        numeroDossier: '(Aucun)',
        nomFournisseur: 'O.S.M',
        montantHT: 100.0,
        montantTVA: 10.0,
        montantTTC: 110.0,
        phase: 'a_traiter',
      },
      {
        id: '3',
        numeroFacture: 'F20251213091',
        numeroDepense: '(Aucun)',
        numeroDossier: '(Aucun)',
        nomFournisseur: 'SDCV',
        montantHT: 100.0,
        montantTVA: 20.0,
        montantTTC: 120.0,
        phase: 'a_traiter',
      },
      {
        id: '4',
        numeroFacture: 'F20251980992',
        numeroDepense: '(Aucun)',
        numeroDossier: '(Aucun)',
        nomFournisseur: 'DOCAPOSTE',
        montantHT: 100.0,
        montantTVA: 5.5,
        montantTTC: 105.5,
        phase: 'a_traiter',
      },
    ];
  }

  getInvoiceById(id: string): InvoiceDetail | null {
    const invoice = this.invoicesSignal().find(inv => inv.id === id);
    if (!invoice) return null;

    // Mock detailed invoice data
    return {
      ...invoice,
      activite: 'PRET',
      serviceDestinataire: '2K1',
      gestionnaire: 'Renault Claire',
      codeProduit: 'EXPORT',
      numeroDossierAvenant: 'DOS02045761/01',
      numeroChantierAvenant: '(Aucun)',
      numeroDepenseSituation: '(Aucun)',
      nomMarche: '(Aucun)',
      dateReception: '26/01/2026',
      dateFacture: '16/01/2026',
      dateExigibilite: '26/01/2026',
      commentaires: this.getMockComments(),
      historique: this.getMockHistory()
    };
  }

  private getMockComments(): InvoiceComment[] {
    return [
      {
        date: '16/01/2026 16:45:48',
        gestionnaire: 'BATCH Batch',
        commentaire: 'Note sur la facture'
      }
    ];
  }

  private getMockHistory(): InvoiceHistory[] {
    return [
      {
        id: 2890,
        evenement: 'Evenement reçu par CFE',
        message: '(Aucun)',
        dateTraitement: '—',
        codeRetour: 0
      },
      {
        id: 2892,
        evenement: 'LIEGED',
        message: 'AUCUNE liaison GED',
        dateTraitement: '16/01/2026 15:46:01',
        codeRetour: 0
      },
      {
        id: 2893,
        evenement: 'Mise à jour Jalon',
        message: '(Aucun)',
        dateTraitement: '16/01/2026 15:46:02',
        codeRetour: 0
      },
      {
        id: 2891,
        evenement: 'Orientation Automatique',
        message: '(Aucun)',
        dateTraitement: '16/01/2026 15:46:02',
        codeRetour: 0
      }
    ];
  }

  // Method to update invoices (for future API integration)
  updateInvoices(invoices: Invoice[]): void {
    this.invoicesSignal.set(invoices);
  }
}