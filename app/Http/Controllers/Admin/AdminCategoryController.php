<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\View\View;

class AdminCategoryController extends Controller
{
    public function index(): View
    {
        $categories = Category::with(['allSubcategories'])->where('parent_id', null)->get();
        return view('admin.pages.settings.categories.index',compact('categories'));
    }

    public function getCategoriesForAjax(Request $request): JsonResponse
    {
        $products = Category::query();

        $products = $products->latest();
        return Datatables()->of($products)
            ->addIndexColumn()
            ->addColumn('formatted_id', function ($data) {
                $html = $data->id;
//                // if($data->payment_status == 1){
//                $checkbox = "<input type='checkbox' class='send_parcel' value='$data->id'>";
//                $html .= '<br>'.$checkbox;
                // }
                return $html;
            })
            ->addColumn('formatted_status', function ($data) {
                $html = 'გადაუხდელი';
                if($data->payment_status == 1){
                    $html = 'გადახდილი';
                }
                return $html;
            })
            ->addColumn('formatted_img', function ($data) {
                $html = '';
                if($data->img){
                    $html = '<img src="'.$data->get_image.'" style="width:100px">';
                }
                return $html;
            })
            ->addColumn('action', function ($data) {
//                $html = '';
                $html = $btn = '';
                $html .= $btn . ' <a class="btn btn-primary shadow btn-xs sharp mr-1" href="'.route('admin.settings.categories.edit',$data->id).'"><i class="fa fa-edit"></i></a>';
                if($data->is_sale == 1){
                    $html .= $btn = ' <a class="btn btn-danger shadow btn-xs sharp mr-1 category_sale" data-id='.$data->id.' href="javascript:void(0)" data-bs-toggle="tooltip" data-bs-placement="top" title="ცხელი შეთავაზებიდან წაშლა" ><i class="fa fa-times"></i></a>';
                }else{
                    $html .= $btn = ' <a class="btn btn-success shadow btn-xs sharp mr-1 category_sale" data-id='.$data->id.' href="javascript:void(0)" data-bs-toggle="tooltip" data-bs-placement="top" title="ცხელ შეთავაზებაში დამატება" ><i class="fa fa-check" ></i></a>';
                }
                if(!$data->parent_id){
                    if($data->show_main == 1){
                        $html .= $btn = ' <a class="btn btn-danger shadow btn-xs sharp mr-1" data-id='.$data->id.' href="javascript:void(0)" onclick="showMainCategory(' . $data->id . ')" data-bs-toggle="tooltip" data-bs-placement="top" title="მთავარიდან წაშლა" ><i class="fa fa-home"></i></a>';
                    }else{
                        $html .= $btn = ' <a class="btn btn-success shadow btn-xs sharp mr-1" data-id='.$data->id.' href="javascript:void(0)" onclick="showMainCategory(' . $data->id . ')" data-bs-toggle="tooltip" data-bs-placement="top" title="მთავარზე გამოჩენა" ><i class="fa fa-home" ></i></a>';
                    }
                }
                // $html = $btn .= ' <a class="btn btn-primary shadow btn-xs sharp mr-1 sub-categories" data-id="'.$data->id.'" href="javascript:void(0)" data-bs-toggle="tooltip" data-bs-placement="top" title="ქვეკატეგორიები"><i class="fa fa-list"></i></a>';
                // $html .= $btn = ' <a class="btn btn-primary shadow btn-xs sharp mr-1" target="_blank" href="'.route('admin.settings.categories.edit',$data->id).'" data-bs-toggle="tooltip" data-bs-placement="top" title="ძირითადი კატეგორიის რედაქტირება"><i class="fa fa-edit"></i></a>';
                // $html .= $btn = ' <a class="btn btn-danger shadow btn-xs sharp mr-1" href="javascript:void(0)" onclick="deleteCategory(' . $data->id . ')"><i class="fa fa-trash"></i></a>';

                return $html;
            })
            ->rawColumns(['formatted_id','formatted_status', 'action','formatted_img'])
            ->make(true);
    }

    public function showMainCategory(Request $request){
        try {
            $category = Category::findOrFail($request->id);
            if($category->show_main == 1){
                $category->update(['show_main' => 0]);
                $msg = 'კატეგორია წარმატებით წაიშალა მთავარი გვერდიდან';
            }else{
                $category->update(['show_main' => 1]);
                $msg = 'კატეგორია წარმატებით დაემატა მთავარ გვერდზე';
            }
            return jsonResponse(['status' => 1,'msg' => $msg]);
        } catch (\Exception $exception){
            return jsonResponse(['status' => 0]);
        }
    }

    public function create(): View
    {
        $categories = Category::with(['allSubcategories'])->where('parent_id', null)->get();
        return view('admin.pages.settings.categories.create',compact('categories'));
    }

    public function categorySaleRender(Request $request){
        $category = Category::findOrFail($request->id);
        return jsonResponse(['status' => 0,'html' => view('admin.general.categories.sale',compact('category'))->render()]);
    }

    public function categorySaleStatusSave(Request $request){
        try {
            $product = Category::findOrFail($request->id);
            if($request->is_sale == 'on'){
                $product->update(['is_sale' => 1,'sale_percent' => $request->sale_percent,'start_date' => $request->start_date,'end_date' => $request->end_date]);
            }else{
                $product->update(['is_sale' => 0,'sale_percent' => $request->sale_percent]);
            }

            return jsonResponse(['status' => 0]);
        } catch (\Exception $exception){
            return jsonResponse(['status' => 1]);
        }
    }

    public function edit($id): View
    {
        $category = Category::findOrFail($id);
        return view('admin.pages.settings.categories.edit',compact('category'));
    }

    public function store(Request $request)
    {
        $data = $request->except('image');

        Category::create($data);
        return redirect()->to(route('admin.settings.categories.index'));
    }

    public function update(Request $request,$id)
    {
        $data = $request->except('image');
        $category = Category::findOrFail($id);
        $imageName = $category->img;
        if ($request->image){
            $imageName = time().'.'.$request->image->extension();
            $request->image->move(public_path('category_images'), $imageName);

        }
        $data['img'] = $imageName;
        $category->update($data);
        return redirect()->to(route('admin.settings.categories.index'));
    }

    public function editSubCategory(Request $request)
    {
        $subCategory = Category::findOrFail($request->id);
        return jsonResponse(['status' => 0,'sub_category' => $subCategory]);
    }

    public function subCategoriesAjax(Request $request)
    {
        $category = Category::findOrFail($request->id);
        $title = "კატეგორია: $category->title";
        return \jsonResponse(['status' => 0,'title' => $title,'html' => view('admin.general.categories.sub_categories',compact('category'))->render()]);
    }

    public function subCategorySave(Request $request): JsonResponse
    {
        try {
            Category::updateOrCreate([
                'id' => $request->id
            ],[
                'parent_id' => $request->category_id,
                'title' => $request->sub_category_title
            ]);

            return jsonResponse(['status' => 1]);
        } catch (\Exception $exception) {
            return jsonResponse(['status' => 0,'error' => $exception->getMessage()]);
        }
    }

    public function deleteCategory(Request $request){
        $category = Category::findOrFail($request->id);
        $category->subcategories()->delete();
        $category->delete();
        return jsonResponse(['status' => 1]);
    }
}
