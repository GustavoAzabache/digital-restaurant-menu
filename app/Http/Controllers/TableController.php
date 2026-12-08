<?php

namespace App\Http\Controllers;

use App\Enums\OrderStatus;
use App\Models\Table;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class TableController extends Controller
{
    public function index(): Response
    {
        $tables = Table::with(['orders' => function ($query) {
            $query->whereNotIn('status', [OrderStatus::PAID, OrderStatus::CANCELLED])
                  ->with('dishes');
        }])->orderBy('number')->get();

        return Inertia::render('tables/index', [
            'tables' => $tables,
        ]);
    }

    public function toggleStatus(Table $table): RedirectResponse
    {
        $table->is_occupied ? $table->release() : $table->occupy();

        return back()->with('success', "Estado de la Mesa #{$table->number} actualizado.");
    }
}
