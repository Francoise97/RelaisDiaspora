<?php

namespace App\Modules\Moderation\Services;

use App\Enums\TypeAlerte;
use Illuminate\Support\Str;

class ContactDetector
{
    /**
     * @return array{type: TypeAlerte, score: float}|null
     */
    public function detect(string $content): ?array
    {
        $text = Str::ascii(mb_strtolower($content, 'UTF-8'));
        $text = preg_replace('/\b(?:whats[\s-]*app)\b/', 'whatsapp', $text) ?? $text;
        $text = $this->replaceSpokenDigits($text);

        if (preg_match('/\b(?:hors\s+(?:de\s+)?(?:l\'?appli(?:cation)?|plateforme)|en\s+dehors\s+de\s+(?:l\'?appli(?:cation)?|la\s+plateforme)|outside\s+(?:the\s+)?(?:app|platform)|off[ -]?platform|continue\s+outside)\b/u', $text)) {
            return ['type' => TypeAlerte::Contournement, 'score' => 0.98];
        }

        if (preg_match('/\b(?:donne|envoie|passe|partage|give|send|share|my)\b.{0,35}\b(?:contact|numero|phone|number|responsable|manager)\b|\b(?:numero|contact|phone|number)\b.{0,35}\b(?:responsable|manager)\b/u', $text)) {
            return ['type' => TypeAlerte::Contournement, 'score' => 0.9];
        }

        if (preg_match('/(?:https?:\/\/|www\.)\S+|\b[a-z0-9-]+\s*(?:\.|dot|point)\s*(?:com|org|net|fr|tg|ca|io|co|me|app)\b/u', $text)) {
            return ['type' => TypeAlerte::ContactDetecte, 'score' => 0.99];
        }

        if (preg_match('/\b[\w.+-]+\s*(?:@|arobase| at )\s*[\w-]+(?:\s*(?:\.|point)\s*[\w-]+)+\b/u', $text)
            || preg_match('/\barobase\b.{0,30}\b(?:gmail|yahoo|outlook|hotmail|icloud|protonmail)\b/u', $text)
            || preg_match('/(?<![\w.])@[a-z0-9_.]{3,}\b/u', $text)) {
            return ['type' => TypeAlerte::ContactDetecte, 'score' => 0.99];
        }

        if (preg_match('/\b(?:whatsapp|telegram|signal|wechat|snapchat|facebook|instagram|tiktok)\b/u', $text)) {
            return ['type' => TypeAlerte::ContactDetecte, 'score' => 0.92];
        }

        if ($this->containsPhoneNumber($text)) {
            return ['type' => TypeAlerte::ContactDetecte, 'score' => 0.95];
        }

        return null;
    }

    private function replaceSpokenDigits(string $text): string
    {
        $digits = [
            'zero' => '0',
            'one' => '1',
            'un' => '1',
            'une' => '1',
            'two' => '2',
            'deux' => '2',
            'three' => '3',
            'trois' => '3',
            'four' => '4',
            'quatre' => '4',
            'five' => '5',
            'cinq' => '5',
            'six' => '6',
            'seven' => '7',
            'sept' => '7',
            'eight' => '8',
            'huit' => '8',
            'nine' => '9',
            'neuf' => '9',
        ];

        $text = preg_replace_callback(
            '/\b[a-z]+\b/',
            fn (array $match): string => $digits[$match[0]] ?? $match[0],
            $text
        ) ?? $text;

        return preg_replace_callback(
            '/(?<![a-z0-9])[0-9ol]+(?:[\s().-]+[0-9ol]+)+(?![a-z0-9])/u',
            fn (array $match): string => strtr($match[0], ['o' => '0', 'l' => '1']),
            $text
        ) ?? $text;
    }

    private function containsPhoneNumber(string $text): bool
    {
        preg_match_all(
            '/(?<![a-z0-9])\+?[0-9]+(?:[\s().-]+[0-9]+)*(?![a-z0-9])/u',
            $text,
            $matches,
            PREG_OFFSET_CAPTURE
        );

        foreach ($matches[0] as [$candidate, $offset]) {
            $digits = preg_replace('/\D/', '', $candidate) ?? '';

            if (strlen($digits) < 8 || strlen($digits) > 15) {
                continue;
            }

            $prefix = substr($text, max(0, $offset - 45), min(45, $offset));
            $suffix = substr($text, $offset + strlen($candidate), 30);

            if (preg_match('/\b(?:commande|order|reference|ref|prix|fcfa|cfa|quantite|quantity|facture)\b[^.!?]{0,20}$/u', $prefix)
                || preg_match('/^\s*(?:fcfa|cfa|commande|order|reference|ref|facture)\b/u', $suffix)) {
                continue;
            }

            $groups = preg_split('/[\s().-]+/', trim($candidate, " \t\n\r\0\x0B.+-")) ?: [];
            $date = count($groups) === 3
                && strlen($groups[0]) === 4
                && strlen($groups[1]) <= 2
                && strlen($groups[2]) <= 2;
            $shortGroups = count($groups) >= 3
                && ! $date
                && collect($groups)->every(fn (string $group): bool => strlen($group) <= 4);

            if ($shortGroups || count($groups) === 1) {
                return true;
            }
        }

        return false;
    }
}
