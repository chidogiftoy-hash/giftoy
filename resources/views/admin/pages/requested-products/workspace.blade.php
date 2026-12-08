@extends('admin.layouts.app')
@section('content')
<div id="chido-demand"></div>
<template id="chido-demand-content">
<style>{!! file_get_contents(resource_path('demand-workspace/shell.css')) !!}{!! file_get_contents(resource_path('demand-workspace/store.css')) !!}{!! file_get_contents(resource_path('demand-workspace/analytics.css')) !!}
{!! file_get_contents(resource_path('demand-workspace/admin.css')) !!}</style>
<div class="workspace-nav"><nav class="main-nav" aria-label="ძირითადი ხედები"><a href="#stores" id="to-stores"><i data-icon="store"></i>მაღაზიის მოთხოვნები</a><a href="#analytics" id="to-analytics"><i data-icon="chart"></i>საერთო ანალიზი</a></nav>
<a class="demo-button" href="?classic=1">მოთხოვნების მართვა</a></div>
<div class="content">
<div class="page-title"><div><h1 id="page-name">მაღაზიის მოთხოვნები</h1><p id="page-intro"></p></div><button class="primary" id="add-btn"><i data-icon="plus"></i>მოთხოვნის დამატება</button></div>
<section class="period-strip" aria-label="პერიოდის არჩევა"><div class="units" role="group" aria-label="პერიოდი"><button data-unit="day">დღე</button><button data-unit="week">7 დღე</button><button data-unit="month">30 დღე</button><button data-unit="custom">თარიღებით</button></div><div class="date-group"><button id="prev" aria-label="წინა პერიოდი"><i data-icon="prev"></i></button><button id="date-pick" aria-label="თარიღის არჩევა"><i data-icon="calendar"></i><span id="period-label"></span></button><button id="next" aria-label="შემდეგი პერიოდი"><i data-icon="next"></i></button></div></section>
<div id="view" tabindex="-1" aria-live="off"></div></div>
<dialog id="dialog" aria-labelledby="dialog-title"><div class="modal-head"><h2 id="dialog-title"></h2><button class="round-btn" id="dismiss" aria-label="დახურვა"><i data-icon="close"></i></button></div><div id="modal-body"></div></dialog>
<div id="notice" class="toast" role="status" aria-live="polite"></div>

</template>
<script>
window.chidoDemandRoot = document.getElementById('chido-demand').attachShadow({mode:'open'});
window.chidoDemandRoot.append(document.getElementById('chido-demand-content').content.cloneNode(true));
window.workspaceData={{ Illuminate\Support\Js::from($workspace) }};
</script>
@foreach(['model','store','analytics','shell'] as $script)
<script>{!! file_get_contents(resource_path('demand-workspace/'.$script.'.js')) !!}</script>
@endforeach
@endsection
