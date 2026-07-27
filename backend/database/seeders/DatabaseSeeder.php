<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use App\Models\User;
use App\Models\Consignor;
use App\Models\Product;
use App\Models\ProductMedia;
use App\Models\Verification;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // 1. Create Users
        $admin = User::create([
            'name' => 'Surega',
            'email' => 'admin@gutshoes.com',
            'phone' => '08123456789',
            'role' => 'admin',
            'password' => Hash::make('password'),
        ]);

        $buyer = User::create([
            'name' => 'Jane Doe',
            'email' => 'buyer@example.com',
            'phone' => '08987654321',
            'role' => 'buyer',
            'password' => Hash::make('password'),
        ]);

        // 2. Create Consignors
        $consignor1 = Consignor::create([
            'name' => 'Rafi Ahmad',
            'contact_info' => 'rafi@example.com, +62811111111',
            'bank_info' => 'BCA 1234567890 (Rafi Ahmad)',
        ]);

        $consignor2 = Consignor::create([
            'name' => 'Gisella',
            'contact_info' => 'gisella@example.com, +62822222222',
            'bank_info' => 'Mandiri 9876543210 (Gisella)',
        ]);

        // 2b. Create Sample Vouchers
        \App\Models\Voucher::create([
            'code' => 'WELCOME10',
            'discount_type' => 'percentage',
            'discount_value' => 10.00, // 10%
            'min_spend' => 1000000.00,
            'max_uses' => 100,
            'used_count' => 0,
            'expires_at' => now()->addMonths(6),
        ]);

        \App\Models\Voucher::create([
            'code' => 'GUTSHOES50K',
            'discount_type' => 'fixed',
            'discount_value' => 50000.00, // 50k IDR
            'min_spend' => 500000.00,
            'max_uses' => 50,
            'used_count' => 0,
            'expires_at' => now()->addMonths(6),
        ]);

        // 2c. Create Initial Buyer Reviews
        \App\Models\Review::create([
            'name' => 'Bagas Prasetyo',
            'role_title' => 'Sneakerhead Jakarta',
            'rating' => 5,
            'comment' => 'Sepatu Air Jordan 1 mendarat mulus! Fitur 360° viewer sangat membantu buat liat detail jahitan sebelum checkout.',
            'status' => 'approved',
        ]);

        \App\Models\Review::create([
            'name' => 'Fikri Ramadhan',
            'role_title' => 'Collector Bandung',
            'rating' => 5,
            'comment' => 'Pengiriman via JNE YES super cepat. Notifikasi WhatsApp resi otomatis langsung masuk begitu di-pack!',
            'status' => 'approved',
        ]);

        \App\Models\Review::create([
            'name' => 'Dion Setiawan',
            'role_title' => 'Buyer Surabaya',
            'rating' => 5,
            'comment' => 'Gak was-was lagi beli sneaker resell. Badge verified & checklist per item-nya bikin yakin 100% original.',
            'status' => 'approved',
        ]);

        // 3. Create Products

        // Product 1: Jordan 1 Retro High (Consignment - Active/Listed)
        $jordan = Product::create([
            'name' => 'Air Jordan 1 Retro High',
            'brand' => 'Jordan',
            'category' => 'Retro',
            'size' => '44',
            'base_price' => 2700000.00,
            'condition' => 'Deadstock',
            'description' => 'Premium full-grain leather upper, classical Chicago styling. Sourced from consignment.',
            'status' => 'listed',
            'inventory_type' => 'consignment',
            'consignor_id' => $consignor1->id,
            'cost_basis' => null,
        ]);

        // Add 4-angle media for 360 viewer
        $mediaUrls = [
            'https://lh3.googleusercontent.com/aida-public/AB6AXuBpZRuju6vyg9xVYWXEFUCEszyFHzbc0zZruskj8p-Yz9a7HqohcTLCLWEkIrWX-a6hUh2jr9oikgAYFVCX6Ftd2NuVM5ru28825Jef7Kl0BkTac5MP4DS5-0qE460zpN9d7mXJsyTtRviiE1Nqp5YEW6FRsZlT-Rj8HEspL-bZDuOLRUZkcZrWIwbaXD1yfsdG-VIDQbRPgI2HQJWOlqFZrb7s6QmxnsnqrqXw2XE_ijOaGWkJm4dlFPfar9RTAyJmyRunOukajAY',
            'https://lh3.googleusercontent.com/aida-public/AB6AXuDtgnkLZSqqutbLjgL8LxG24g-U6FhJPhcbRGPG5_ZUHo71hOkptrLlUh7QE33THNO_T1om8Vy1NtMh29wqiLmDazdrKedwwryBJaqpEtmBcxY0_FteoRqViDLz0k4Ns6MW68RBWIo1hLL791kq9EkviDT9yj_OHiwSFys_Xf0Q2VKfmJ6hQnPeeqRnZsjgdQXztqlKzObfUF2krLhm4hFEVXNynXP3Btfih3h9ipmFX-WZ8UTczGA3bRy78M8OHAXwQqa52e-QSXo',
            'https://lh3.googleusercontent.com/aida-public/AB6AXuAoJ4dAa9zP2IvtiMzjBANH6Hwz9i8y12pCqrtUUQVG7cneRk3wq5eCXXMRoHBGVQjul9tFcDVj8w6GaccJh9_IHmQzl6DMMh5sqLfAr4Vhyn1Uj9IPs9Kn840s5v_d0U90kjmKHNF3_5LXYIoLC2AYEfYvbU0b7r9AJD2WiIdKXt4NBpSV2p-bPpvtQEag8cfys6JpcUM4dn-Ket-hGi2Ng_FYjF6pdAJZwyxdmDl4pi2vsvEofZ_rokXXaePEBPFkp6u2f7IAuoA',
            'https://lh3.googleusercontent.com/aida-public/AB6AXuCVOi_eg_mau8QrD3kUUHoWzYDE96a92Rjv4IgorXYDawS_AFS928rhOMsbIioKr7qYus4RdDZs2pcXANhMofnAlNYjQnZLTKa7jvK92JAQ2l9diQubmNb7e9iN5QyEddDDgIz1ABoY8yKQPgt0FeNk2of0YGYeG_qNKWzm9PuFV8kLgZKPUbB_7cnjoZEP4TOS1npsyU2TO2-XukDaBvrEwbLaiYxrPDUXLCIVxjy8KfwXcJcIdTyb8se4dd_zbfSlVShy0VYccwU',
        ];

        foreach ($mediaUrls as $idx => $url) {
            ProductMedia::create([
                'product_id' => $jordan->id,
                'type' => 'image_360',
                'sequence_order' => $idx,
                'file_url' => $url,
            ]);
        }

        // Add Verification Checklist
        Verification::create([
            'product_id' => $jordan->id,
            'checklist_json' => [
                'stitching' => true,
                'glue' => true,
                'sole' => true,
                'logo' => true,
                'tag' => true,
                'smell' => true,
            ],
            'verified_by' => $admin->id,
            'verified_at' => now(),
            'notes' => 'Stitching and wings logo match authentic templates. Leather quality is correct. Passed verification.',
        ]);

        // Product 2: G-Hyper Velocity X1 (Owned Stock - Active/Listed)
        $velocity = Product::create([
            'name' => 'G-Hyper Velocity X1',
            'brand' => 'GutShoes',
            'category' => 'Performance',
            'size' => '45',
            'base_price' => 4200000.00,
            'condition' => 'New In Box',
            'description' => 'Electric blue high-top sneaker with neon cyan glowing soles. Sourced as owned stock.',
            'status' => 'listed',
            'inventory_type' => 'stock',
            'cost_basis' => 2250000.00,
        ]);

        ProductMedia::create([
            'product_id' => $velocity->id,
            'type' => 'photo',
            'sequence_order' => 0,
            'file_url' => 'https://lh3.googleusercontent.com/aida-public/AB6AXuAkdVNtKZsD_M4YnuXhms1MtQ5c-bxvj9tX-x31R7in9UKIlwdH-8P_Zhcxo9clqlKy1Jb36JxfWptv0er1FIMQq-reHm6hHoqsa4etxyA5S2gnUSyhC-g2RJA-MTohLuIlRj_WMVfGZqVq-7KuDyvpR8OO-R9Z_zE8eI7X9B6L4_UETqj2BboWBsvnT1tlOdaHHYTkQ_dyjWzX4lUJ8Mr9l_CRnCjfmAznQWaUrLfUqMcwVVRYayviKn-P0QC1CVwHJjXPiUgJEnY',
        ]);

        Verification::create([
            'product_id' => $velocity->id,
            'checklist_json' => [
                'stitching' => true,
                'glue' => true,
                'sole' => true,
                'logo' => true,
                'tag' => true,
                'smell' => true,
            ],
            'verified_by' => $admin->id,
            'verified_at' => now(),
            'notes' => 'In-house proprietary release. Premium quality confirmed.',
        ]);

        // Product 3: Nike Tiffany Air Force 1 (Consignment - Active/Listed)
        $tiffany = Product::create([
            'name' => 'Nike Tiffany Air Force 1',
            'brand' => 'Nike',
            'category' => 'Lifestyle',
            'size' => '42.5',
            'base_price' => 14250000.00,
            'condition' => 'Deadstock',
            'description' => 'Exclusive collaboration. Premium nubuck leather in classic Tiffany blue.',
            'status' => 'listed',
            'inventory_type' => 'consignment',
            'consignor_id' => $consignor2->id,
            'cost_basis' => null,
        ]);

        ProductMedia::create([
            'product_id' => $tiffany->id,
            'type' => 'photo',
            'sequence_order' => 0,
            'file_url' => 'https://lh3.googleusercontent.com/aida-public/AB6AXuDo85Na7Vs-fEEMwcgPOtQ9kRIkPa3dPKUPO_Die2-kQE9mx6UXtYXa7-wo4BSL3XxmTsNnnIi6SIx3Uo5xzZHYBKzArtUMrDsXtub_rW8rJz5_oFjtR3j02Bj4aueQ6C8FbOS579L3TVR5mFPLCgiAXm0XPDQ-Yhh-Jw-HsTzM13kbJyM1AkaIL6NsmxswcfZlxxdC5UfSNtq6mIvm-HOC_VIjh_6SR6L80oU09FKnaeeSkHAIMvBFrYyROhFF9GHDAqLXR4KHvao',
        ]);

        Verification::create([
            'product_id' => $tiffany->id,
            'checklist_json' => [
                'stitching' => true,
                'glue' => true,
                'sole' => true,
                'logo' => true,
                'tag' => true,
                'smell' => true,
            ],
            'verified_by' => $admin->id,
            'verified_at' => now(),
            'notes' => 'Tiffany AF1 authenticated. Details checked against verified retail pair.',
        ]);

        // Product 4: Adidas Yeezy Boost 350 (Consignment - Pending Verification)
        $yeezy = Product::create([
            'name' => 'Adidas Yeezy Boost 350 V2',
            'brand' => 'Adidas',
            'category' => 'Lifestyle',
            'size' => '44.5',
            'base_price' => 4800000.00,
            'condition' => 'New In Box',
            'description' => 'Pending authentication. Sourced from consignor Rafi Ahmad.',
            'status' => 'pending_verification',
            'inventory_type' => 'consignment',
            'consignor_id' => $consignor1->id,
            'cost_basis' => null,
        ]);

        ProductMedia::create([
            'product_id' => $yeezy->id,
            'type' => 'photo',
            'sequence_order' => 0,
            'file_url' => 'https://lh3.googleusercontent.com/aida-public/AB6AXuCST2d1syskGaGfTdrU9KTl8eOIw9PZX8mHo0xXKCwX3bF_sfjLehSMYdCcsOARy-ud29dys6RMTxlM1RY_-rV_pbXgQyuFzAduxbuVVEvgiKbBPI51VFkm1a_51p-7TnD5Xuf5G3JjJrpXF2xfx8Xfmku9PTDY_dElt4uV7zXjRBe1GGsJC6lbIaopWCWOEkll0vyCROioiMW0rbZ0ENN592MraV2EWe0ylTwmrBiKRlEVStb7QV3ncM7SxueK7l9UpvHAYPwllXA',
        ]);

        // Product 5: Off-White Dunk
        $offwhite = Product::create([
            'name' => 'Off-White x Nike Dunk Low',
            'brand' => 'Nike',
            'category' => 'Lifestyle',
            'size' => '43',
            'base_price' => 7500000.00,
            'condition' => 'Deadstock',
            'description' => 'Virgil Abloh signature zip-tie and extra lacing. Pristine condition.',
            'status' => 'listed',
            'inventory_type' => 'stock',
            'cost_basis' => 5000000.00,
        ]);

        ProductMedia::create([
            'product_id' => $offwhite->id,
            'type' => 'photo',
            'sequence_order' => 0,
            'file_url' => 'http://localhost:5173/dummy-shoes/offwhite_dunk.png',
        ]);

        // Product 6: Travis Scott AJ1
        $travis = Product::create([
            'name' => 'Travis Scott x Air Jordan 1 Low Mocha',
            'brand' => 'Jordan',
            'category' => 'Retro',
            'size' => '42.5',
            'base_price' => 22000000.00,
            'condition' => 'Deadstock',
            'description' => 'Reverse swoosh, mocha brown suede overlays. Verified authentic.',
            'status' => 'listed',
            'inventory_type' => 'consignment',
            'consignor_id' => $consignor2->id,
            'cost_basis' => null,
        ]);

        ProductMedia::create([
            'product_id' => $travis->id,
            'type' => 'photo',
            'sequence_order' => 0,
            'file_url' => 'http://localhost:5173/dummy-shoes/travis_scott.png',
        ]);

        // Product 7: New Balance 990v6
        $nb = Product::create([
            'name' => 'New Balance 990v6 Grey',
            'brand' => 'New Balance',
            'category' => 'Lifestyle',
            'size' => '44',
            'base_price' => 3500000.00,
            'condition' => 'New In Box',
            'description' => 'Classic grey mesh and suede, supreme comfort. Daily staple.',
            'status' => 'listed',
            'inventory_type' => 'stock',
            'cost_basis' => 2000000.00,
        ]);

        ProductMedia::create([
            'product_id' => $nb->id,
            'type' => 'photo',
            'sequence_order' => 0,
            'file_url' => 'http://localhost:5173/dummy-shoes/nb_990v6.png',
        ]);

        // Product 8: Asics Gel-Kayano 14
        $asics = Product::create([
            'name' => 'Asics Gel-Kayano 14 Silver Metallic',
            'brand' => 'Asics',
            'category' => 'Performance',
            'size' => '41',
            'base_price' => 2800000.00,
            'condition' => 'Deadstock',
            'description' => 'Y2K runner aesthetic, metallic silver overlays over cream mesh.',
            'status' => 'listed',
            'inventory_type' => 'consignment',
            'consignor_id' => $consignor1->id,
            'cost_basis' => null,
        ]);

        ProductMedia::create([
            'product_id' => $asics->id,
            'type' => 'photo',
            'sequence_order' => 0,
            'file_url' => 'http://localhost:5173/dummy-shoes/asics.png',
        ]);

        // Product 9: Chunky Dunky
        $chunky = Product::create([
            'name' => 'Nike SB Dunk Low Chunky Dunky',
            'brand' => 'Nike',
            'category' => 'Lifestyle',
            'size' => '45',
            'base_price' => 19500000.00,
            'condition' => 'Deadstock',
            'description' => 'Ben & Jerry\'s collaboration. Cow print, dripping swoosh. Highly sought after.',
            'status' => 'listed',
            'inventory_type' => 'stock',
            'cost_basis' => 15000000.00,
        ]);

        ProductMedia::create([
            'product_id' => $chunky->id,
            'type' => 'photo',
            'sequence_order' => 0,
            'file_url' => 'http://localhost:5173/dummy-shoes/chunky.png',
        ]);
    }
}
