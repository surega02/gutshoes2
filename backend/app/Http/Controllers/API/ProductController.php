<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\Request;

class ProductController extends Controller
{
    public function index(Request $request)
    {
        $query = Product::with(['media', 'verification'])->where('status', 'listed');

        if ($request->has('search') && !empty($request->search)) {
            $search = $request->search;
            $query->where(function($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('brand', 'like', "%{$search}%")
                  ->orWhere('description', 'like', "%{$search}%");
            });
        }

        if ($request->has('brand') && !empty($request->brand)) {
            $brands = is_array($request->brand) ? $request->brand : explode(',', $request->brand);
            $query->whereIn('brand', $brands);
        }

        if ($request->has('size') && !empty($request->size)) {
            $sizes = is_array($request->size) ? $request->size : explode(',', $request->size);
            $query->whereIn('size', $sizes);
        }

        if ($request->has('condition') && !empty($request->condition)) {
            $conditions = is_array($request->condition) ? $request->condition : explode(',', $request->condition);
            $query->whereIn('condition', $conditions);
        }

        if ($request->has('min_price')) {
            $query->where('base_price', '>=', $request->min_price);
        }

        if ($request->has('max_price')) {
            $query->where('base_price', '<=', $request->max_price);
        }

        // Sorting
        $sortBy = $request->get('sort_by', 'newest');
        switch ($sortBy) {
            case 'price_low':
                $query->orderBy('base_price', 'asc');
                break;
            case 'price_high':
                $query->orderBy('base_price', 'desc');
                break;
            case 'popular':
                $query->orderBy('id', 'desc'); // Fallback for popular
                break;
            case 'newest':
            default:
                $query->orderBy('created_at', 'desc');
                break;
        }

        $products = $query->get();

        return response()->json($products);
    }

    public function show($id)
    {
        $product = Product::with(['media', 'verification', 'consignor'])->findOrFail($id);

        return response()->json($product);
    }

    public function brands()
    {
        $brands = Product::where('status', 'listed')->distinct()->pluck('brand');
        return response()->json($brands);
    }

    public function sizes()
    {
        $sizes = Product::where('status', 'listed')->distinct()->pluck('size');
        $sorted = $sizes->sortBy(function($size) {
            return (float) $size;
        })->values();
        return response()->json($sorted);
    }
}
