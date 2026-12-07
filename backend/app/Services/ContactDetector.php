<?php

namespace App\Services;

final class ContactDetector
{
    public function analyze(string $text): array
    {
        $normalized = mb_strtolower($text);
        $normalized = str_replace([
            ' arobase ', ' at ', ' chien ', ' dot ',
            ' ', '-', '_', '/', '\\',
        ], ['@', '@', '@', '.', '', '', '', '', ''], $normalized);

        $normalizedLetters = strtr($normalized, [
            'zéro' => '0', 'zero' => '0', 'un' => '1', 'deux' => '2',
            'trois' => '3', 'quatre' => '4', 'cinq' => '5', 'six' => '6',
            'sept' => '7', 'huit' => '8', 'neuf' => '9', 'o' => '0',
        ]);

        $score = 0;
        $reasons = [];

        if (preg_match('/(?:\+?\d[\d\s().-]{6,}\d)/u', $text)) {
            $score += 4;
            $reasons[] = 'numero';
        }
        if (preg_match('/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/iu', $normalized) || str_contains($normalized, ' arobase ')) {
            $score += 4;
            $reasons[] = 'email';
        }
        if (preg_match('/https?:\/\/|www\.|\bwhatsapp\b|telegram|snapchat|facebook|instagram|tiktok|twitter|x\.com/iu', $normalized)) {
            $score += 4;
            $reasons[] = 'lien_reseau';
        }
        if (preg_match('/@(?![a-z0-9]*$)|@[a-z0-9_]{3,}/iu', $text)) {
            $score += 3;
            $reasons[] = 'pseudo';
        }
        if (preg_match('/(numero|numéro|tel|telephone|téléphone|contact|manager|responsable|gmail).*(responsable|manager|donne|give|appel|appelle)/iu', $normalized)
            || preg_match('/(give me|send me|donne-moi|partage-moi).*(number|contact|tel|telephone)/iu', $normalized)) {
            $score += 5;
            $reasons[] = 'responsable';
        }
        if (preg_match('/(hors de l.appli|hors appli|continue hors|direct|privé|prive|on continue)/iu', $normalized)) {
            $score += 4;
            $reasons[] = 'contournement';
        }
        if (preg_match('/\b\d{2}(?:[.\s-]?\d{2}){3,}\b/u', $normalizedLetters)) {
            $score += 4;
            $reasons[] = 'numero_deguise';
        }

        return [
            'blocked' => $score >= 3,
            'score' => $score,
            'reasons' => array_values(array_unique($reasons)),
            'display_body' => $score >= 3 ? '[message masqué : partage de contact interdit]' : $text,
        ];
    }
}
