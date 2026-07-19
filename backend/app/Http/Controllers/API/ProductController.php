<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\Request;

class ProductController extends Controller
{
    public function index(Request $request)
    {
        // We only show listed products to the public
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

        $products = $query->orderBy('created_at', 'desc')->get();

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
        // Sort sizes numerically if possible
        $sorted = $sizes->sortBy(function($size) {
            return (float) $size;
        })->values();
        return response()->json($sorted);
    }
}
