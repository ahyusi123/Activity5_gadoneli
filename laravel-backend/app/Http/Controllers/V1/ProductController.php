<?php

namespace App\Http\Controllers\V1;

use App\Traits\ApiResponses;
use App\Models\Product;
use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\DB;

class ProductController extends Controller
{
    use ApiResponses;

    public function index()
    {
        $products = Product::with('category')->paginate(10);
        return $this->ok('Products retrieved successfully', $products);
    }

    public function show(Product $product)
    {
        $product->load('category');
        return $this->ok('Product retrieved successfully', $product);
    }

    public function queries()
    {
        // 1. Select product name and price
        $nameAndPrice = Product::select('name', 'price')->get();

        // 2. Retrieve products with their category
        $productsWithCategory = Product::with('category')->get();

        // 3. Order products by price (ascending)
        $productsOrderedByPrice = Product::select('id', 'name', 'price')
            ->orderBy('price', 'asc')->get();

        // 4. Retrieve the first five products
        $firstFiveProducts = Product::with('category')->limit(5)->get();

        // 5. Filter products with price greater than or equal to 3
        $priceGreaterThanOrEqual = Product::with('category')
            ->where('price', '>=', 3)->get();

        // 6. Filter products under the Electronics category
        $electronics = Product::with('category')->whereHas('category', function ($q) {
            $q->where('name', 'Electronics');
        })->get();

        // 7–10. Aggregate product prices
        $totalPrice = round((float) Product::sum('price'), 2);
        $averagePrice = round((float) Product::avg('price'), 2);
        $highestPrice = round((float) (Product::max('price') ?? 0), 2);
        $lowestPrice = round((float) (Product::min('price') ?? 0), 2);

        // 11. Total product price per category
        $totalPricePerCategory = Product::join('categories', 'products.category_id', '=', 'categories.id')
            ->select('categories.name', DB::raw('ROUND(SUM(products.price), 2) as total_price'))
            ->groupBy('categories.id', 'categories.name')->orderBy('categories.name')->get();

        // 12. Average product price per category
        $averagePricePerCategory = Product::join('categories', 'products.category_id', '=', 'categories.id')
            ->select('categories.name', DB::raw('ROUND(AVG(products.price), 2) as avg_price'))
            ->groupBy('categories.id', 'categories.name')->orderBy('categories.name')->get();

        // 13. Lowest product price per category
        $lowestPricePerCategory = Product::join('categories', 'products.category_id', '=', 'categories.id')
            ->select('categories.name', DB::raw('ROUND(MIN(products.price), 2) as min_price'))
            ->groupBy('categories.id', 'categories.name')->orderBy('categories.name')->get();

        // 14. Sort category averages from lowest to highest
        $averagePriceSorted = Product::join('categories', 'products.category_id', '=', 'categories.id')
            ->select('categories.name', DB::raw('ROUND(AVG(products.price), 2) as avg_price'))
            ->groupBy('categories.id', 'categories.name')->orderBy('avg_price', 'asc')->get();

        // 15. Compare average prices of Electronics and Books
        $electronicsAndBooks = Product::join('categories', 'products.category_id', '=', 'categories.id')
            ->whereIn('categories.name', ['Electronics', 'Books'])
            ->select('categories.name', DB::raw('ROUND(AVG(products.price), 2) as avg_price'))
            ->groupBy('categories.id', 'categories.name')->get();

        $queryResults = [
            'name_and_price' => $nameAndPrice,
            'products_with_category' => $productsWithCategory,
            'products_ordered_by_price' => $productsOrderedByPrice,
            'first_five_products' => $firstFiveProducts,
            'price_greater_than_or_equal' => $priceGreaterThanOrEqual,
            'electronics' => $electronics,
            'total_price' => $totalPrice,
            'average_price' => $averagePrice,
            'highest_price' => $highestPrice,
            'lowest_price' => $lowestPrice,
            'total_price_per_category' => $totalPricePerCategory,
            'average_price_per_category' => $averagePricePerCategory,
            'lowest_price_per_category' => $lowestPricePerCategory,
            'average_price_sorted' => $averagePriceSorted,
            'electronics_and_books' => $electronicsAndBooks,
        ];

        return $this->success('All 15 product analytics queries retrieved successfully', [
            'queries' => $queryResults,
            'analytics' => [
                'total_price' => $totalPrice,
                'average_price' => $averagePrice,
                'highest_price' => $highestPrice,
                'lowest_price' => $lowestPrice,
                'total_price_per_category' => $totalPricePerCategory,
                'average_price_per_category' => $averagePricePerCategory,
                'lowest_price_per_category' => $lowestPricePerCategory,
                'average_price_sorted' => $averagePriceSorted,
                'electronics_and_books' => $electronicsAndBooks,
            ],
        ]);
    }
}
