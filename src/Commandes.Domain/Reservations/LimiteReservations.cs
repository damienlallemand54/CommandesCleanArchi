namespace Commandes.Domain.Reservations;

/// <summary>Règle de quota (slides 11 à 14) : fonction pure, testable sans base ni serveur.</summary>
public static class LimiteReservations
{
    public static int Plafond(Profil profil) => profil == Profil.Enseignant ? 10 : 5;

    public static bool PeutReserver(int reservationsActives, Profil profil) =>
        reservationsActives < Plafond(profil);
}
