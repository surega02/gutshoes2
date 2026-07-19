<?php

namespace App\Services;

class ShippingService
{
    public function getRates($city, $postalCode)
    {
        // Static mock rates for local courier delivery in Indonesia
        return [
            [
                'code' => 'sicepat',
                'name' => 'SiCepat Halu (Standard)',
                'cost' => 0.00,
                'etd' => '4-6 Business Days',
                'tag' => 'FREE'
            ],
            [
                'code' => 'jnt',
                'name' => 'J&T Express Reg',
                'cost' => 12.00,
                'etd' => '2-3 Business Days',
                'tag' => 'REGULAR'
            ],
            [
                'code' => 'jne',
                'name' => 'JNE YES (Sonic Express)',
                'cost' => 24.00,
                'etd' => '1-2 Business Days',
                'tag' => 'FASTEST'
            ]
        ];
    }
}
