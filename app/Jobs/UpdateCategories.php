<?php

namespace App\Jobs;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use App\Services\InfinatiIntegrationService;
use App\Models\Category;

class UpdateCategories implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    /**
     * Create a new job instance.
     */
    public function __construct()
    {
        //
    }

    /**
     * Execute the job.
     */
    public function handle(InfinatiIntegrationService $infinatiIntegrationService): void
    {
        $categories = $infinatiIntegrationService->getCategories();
        $categories = collect($categories->object()->Result)->filter(function ($item) {
            return $item->ListID != 0 && $item->ListID != 1036915 && $item->ParentID != 1036915;
        });
        
        $apiCategoryIds = $categories->pluck('ListID')->toArray();

        foreach ($categories as $category){
            Category::updateOrCreate([
                'infinati_category_id' => $category->ListID,
            ],[
                'title' => $category->ListName,
                'parent_id' => ($category->ParentID != 0) ? $category->ParentID : null
            ]);
        }

    }
}
