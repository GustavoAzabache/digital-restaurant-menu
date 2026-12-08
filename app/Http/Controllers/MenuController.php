<?php

namespace App\Http\Controllers;

use App\Enums\DishType;
use App\Models\Dish;
use App\Models\Menu;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class MenuController extends Controller
{
    /**
     * Constructor del armar de menú (borrador en cliente).
     */
    public function create(): Response
    {
        $dishes = Dish::orderBy('type')->orderBy('name')->get();

        $types = collect(DishType::cases())->map(fn (DishType $type) => [
            'value' => $type->value,
            'label' => $type->label(),
        ]);

        $previousMenu = Menu::previous();

        return Inertia::render('menus/create', [
            'dishes' => $dishes,
            'types' => $types,
            'hasMenus' => Menu::exists(),
            'previousMenu' => $previousMenu === null ? null : [
                'date' => $previousMenu->date->toDateString(),
                'dishIds' => $previousMenu->dishes->pluck('id')->all(),
            ],
        ]);
    }

    /**
     * Lista de menús guardados, más reciente primero.
     */
    public function index(): Response
    {
        $types = collect(DishType::cases())->map(fn (DishType $type) => [
            'value' => $type->value,
            'label' => $type->label(),
        ]);

        $menus = Menu::with(['dishes' => fn ($query) => $query->orderBy('menu_dish.position')])
            ->latest('date')
            ->get();

        return Inertia::render('menus/index', [
            'menus' => $menus,
            'types' => $types,
            'dishCount' => Dish::count(),
        ]);
    }

    /**
     * Activa un menú como vigente para hoy. Transaccional: primero
     * desactiva todos los menús, luego activa el seleccionado.
     */
    public function activate(Menu $menu): RedirectResponse
    {
        DB::transaction(function () use ($menu): void {
            Menu::query()->update(['active' => false]);
            $menu->update(['active' => true]);
        });

        return redirect()->route('menus.index')->with('success', 'Menú activo para hoy.');
    }

    /**
     * Guarda el menú del día. Cada guardado crea un menú nuevo;
     * los menús anteriores no se modifican.
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['nullable', 'string', 'max:255'],
            'dishes' => ['required', 'array', 'min:1'],
            'dishes.*' => ['integer', 'distinct', 'exists:dishes,id'],
        ]);

        DB::transaction(function () use ($validated): void {
            $menu = Menu::create([
                'date' => today()->toDateString(),
                'name' => $validated['name'] ?? null,
            ]);

            $positions = collect($validated['dishes'])
                ->mapWithKeys(fn (int $dishId, int $index) => [
                    $dishId => ['position' => $index],
                ]);

            $menu->dishes()->sync($positions);
        });

        return redirect()->route('menus.index')->with('success', 'Menú guardado.');
    }
}
