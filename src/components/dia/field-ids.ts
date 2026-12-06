// Identifiants des messages d'un champ, pour `aria-describedby` (accessibility.md §When Writing).
// Fichier sans "use client" : les champs rendus côté serveur peuvent appeler ces fonctions.
export function fieldMessageId(id: string): string {
  return `${id}-msg`;
}

export function describedBy(id: string, hasMessage: boolean): string | undefined {
  return hasMessage ? fieldMessageId(id) : undefined;
}
