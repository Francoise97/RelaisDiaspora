// Statuts d'une demande (champ statut_demande du backend) en francais lisible
export const REQUEST_STATUS_LABELS: Record<string, string> = {
  publiee: 'Publiée',
  en_attente_offres: 'En attente d’offres',
  attribuee: 'Attribuée',
  terminee: 'Terminée',
  annulee: 'Annulée',
}

export const requestStatusLabel = (status: string): string => REQUEST_STATUS_LABELS[status] ?? status
