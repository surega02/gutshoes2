<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Review;
use Illuminate\Http\Request;

class ReviewController extends Controller
{
    public function index()
    {
        $reviews = Review::where('status', 'approved')
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json($reviews);
    }

    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'role_title' => 'nullable|string|max:255',
            'rating' => 'required|integer|min:1|max:5',
            'comment' => 'required|string|max:1000',
        ]);

        $review = Review::create([
            'user_id' => $request->user()?->id,
            'name' => $request->name,
            'role_title' => $request->role_title ?? 'Verified Buyer',
            'rating' => $request->rating,
            'comment' => $request->comment,
            'status' => 'approved', // Auto approve for solo operator demo
        ]);

        return response()->json([
            'message' => 'Terima kasih! Ulasan kepuasan belanja Anda berhasil dikirim.',
            'review' => $review
        ], 201);
    }
}
