<?php

namespace Tests\Unit;

use App\Modules\Moderation\Services\ContactDetector;
use PHPUnit\Framework\TestCase;

class ContactDetectorTest extends TestCase
{
    public function test_contact_corpus_meets_recall_and_precision_targets(): void
    {
        $detector = new ContactDetector;
        $blockedCorpus = [
            'Mon téléphone est 90 12 34 56.',
            'Appelle-moi au +228 90 12 34 56.',
            '90-12-34-56',
            '9O.l2.34.56',
            'neuf zéro un deux trois quatre cinq six',
            'Contacte-moi au 90123456.',
            'Mon WhatsApp est disponible.',
            'Passe sur whats app.',
            'Écris-moi sur Telegram.',
            '@pseudo_koffi',
            'nom arobase gmail',
            'nom arobase gmail point com',
            'mon adresse est foo@example.com',
            'visite www.example.com',
            'regarde https://example.com',
            'example point com',
            'Donne-moi ton numéro.',
            'Donne-moi le contact du responsable.',
            'Le numéro du responsable.',
            'Give me your manager contact.',
            'Share your phone number.',
            'On continue hors de l’appli.',
            'En dehors de l’application.',
            'outside the app',
            'off-platform please',
            'My number is 123-456-7890.',
            'Message me on WhatsApp.',
            'Contact me on Instagram.',
            'On continue hors plateforme.',
            'Call me outside the platform.',
        ];

        $legitimateCorpus = [
            'J’ai acheté 12 articles pour 25 000 FCFA.',
            'Prix total : 12000 FCFA.',
            'Commande 90123456 prête.',
            'Référence : 20261207.',
            'Livraison prévue le 2026-12-07.',
            'Quantité 12345678.',
            'Code de commande 12345678.',
            'Facture 90123456.',
            'Order No. 90123456.',
            'Un panier contient 8 articles.',
            'Le fournisseur propose 3 services.',
            'Budget maximum : 50000 FCFA.',
            'J’ai réglé 120000.',
            'Rendez-vous à 14 h 30.',
            'Mission créée le 2026-12-07.',
            'Le numéro de commande est 2026120701.',
            'Réf 90123456 validée.',
            'Les articles 90 et 12 ont été livrés.',
            'Je confirme un prix de 9000 FCFA.',
            'Il faut 4 sacs de riz.',
            'Délai : 12 jours.',
            'Le rapport fait 25 lignes.',
            'J’ai payé 1 200 FCFA aujourd’hui.',
            'La livraison arrive dans 48 h.',
            'État de la demande : en cours.',
            'Le code est 123456.',
            'Le devis numéro 1200 est prêt.',
            'Date du rendez-vous : 12/12/2026.',
            'La tâche porte le numéro 20261207.',
            'Le budget prévu est de 12000 et le délai est de 3 jours.',
        ];

        $truePositives = collect($blockedCorpus)
            ->filter(fn (string $text): bool => $detector->detect($text) !== null)
            ->count();
        $falsePositives = collect($legitimateCorpus)
            ->filter(fn (string $text): bool => $detector->detect($text) !== null)
            ->count();
        $falseNegatives = count($blockedCorpus) - $truePositives;

        $recall = $truePositives / count($blockedCorpus);
        $precision = $truePositives / max(1, $truePositives + $falsePositives);

        $this->assertGreaterThanOrEqual(0.90, $recall);
        $this->assertGreaterThanOrEqual(0.85, $precision);
        $this->assertSame(30, count($legitimateCorpus));
        $this->assertSame(30, count($blockedCorpus));
        $this->assertSame(0, $falseNegatives);
    }
}
