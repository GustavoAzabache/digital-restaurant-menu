<?php

namespace App\Http\Controllers;

use App\Enums\DishType;
use App\Models\Dish;
use Inertia\Inertia;
use Inertia\Response;

class DishController extends Controller
{
    public function index(): Response
    {
        $dishes = Dish::orderBy('type')->orderBy('name')->get();

        $types = collect(DishType::cases())->map(fn (DishType $type) => [
            'value' => $type->value,
            'label' => $type->label(),
        ]);

        return Inertia::render('dishes/index', [
            'dishes' => $dishes,
            'types' => $types,
        ]);
    }
}
