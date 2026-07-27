<?php

namespace App\Services;

use Illuminate\Support\Facades\Cache;

class ShippingService
{
    public function getRates($cityId = null, $weightGrams = 1500, $subtotal = 0, $includeInsurance = false)
    {
        $cacheKey = "shipping_rates_{$cityId}_{$weightGrams}";

        $rates = Cache::remember($cacheKey, 86400, function () use ($weightGrams) {
            $weightMultiplier = ceil($weightGrams / 1000);
            
            return [
                [
                    'courier' => 'JNE',
                    'service' => 'REG',
                    'name' => 'JNE Regular',
                    'cost' => 20000 * $weightMultiplier,
                    'etd' => '2-3 Hari Kerja',
                    'tag' => 'STANDAR'
                ],
                [
                    'courier' => 'JNE',
                    'service' => 'YES',
                    'name' => 'JNE Yakin Esok Sampai (YES)',
                    'cost' => 45000 * $weightMultiplier,
                    'etd' => '1 Hari Kerja',
                    'tag' => 'EXPRESS'
                ],
                [
                    'courier' => 'SiCepat',
                    'service' => 'BEST',
                    'name' => 'SiCepat BEST',
                    'cost' => 35000 * $weightMultiplier,
                    'etd' => '1-2 Hari Kerja',
                    'tag' => 'POPULER'
                ],
                [
                    'courier' => 'SiCepat',
                    'service' => 'GOKIL',
                    'name' => 'SiCepat GOKIL (Cargo)',
                    'cost' => 25000 * $weightMultiplier,
                    'etd' => '3-5 Hari Kerja',
                    'tag' => 'HEMAT'
                ],
                [
                    'courier' => 'J&T',
                    'service' => 'EZ',
                    'name' => 'J&T Express EZ',
                    'cost' => 22000 * $weightMultiplier,
                    'etd' => '2-3 Hari Kerja',
                    'tag' => 'REGULER'
                ]
            ];
        });

        $insuranceCost = $includeInsurance ? round($subtotal * 0.002) : 0;

        return [
            'rates' => $rates,
            'insurance_cost' => $insuranceCost,
            'weight_grams' => $weightGrams
        ];
    }
}
