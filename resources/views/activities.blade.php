<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Activity Log</title>
    
    <!-- Bootstrap 5 + Material Design -->
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <link href="https://cdnjs.cloudflare.com/ajax/libs/mdb-ui-kit/6.4.0/mdb.min.css" rel="stylesheet">
</head>
<body class="bg-light">

<div class="container my-5">
    <h2 class="mb-4 text-primary">Activity Log</h2>

    @foreach($activities as $activity)
        <div class="card shadow-sm mb-4">
            <div class="card-body">
                <div class="d-flex justify-content-between align-items-center">
                    <h5 class="card-title">
                        <i class="fas fa-user text-primary"></i> 
                        <strong>User:</strong> {{ $activity->causer?->name ?? 'System' }}
                    </h5>
                    <span class="text-muted">{{ $activity->created_at->format('d/m/Y H:i:s') }}</span>
                </div>

                <div class="row mt-3">
                    <div class="col-md-4">
                        <p><strong>Subject:</strong> {{ $activity->subject_type }} #{{ $activity->subject_id }}</p>
                    </div>
                    <div class="col-md-4">
                        <p><strong>Type:</strong> {{ ucfirst($activity->log_name) }}</p>
                    </div>
                    <div class="col-md-4">
                        <p><strong>Event:</strong> {{ ucfirst($activity->event) }}</p>
                    </div>
                </div>

                <p class="mt-3"><strong>Description:</strong> {{ $activity->description }}</p>

                <div class="row mt-4">
                    <!-- Old Data -->
                    <div class="col-md-6">
                        <h6 class="text-danger"><i class="fas fa-history"></i> Old Data</h6>
                        <div class="table-responsive">
                            <table class="table table-bordered">
                                <thead class="table-danger">
                                    <tr>
                                        <th>Key</th>
                                        <th>Value</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    @foreach(($activity->properties['old'] ?? []) as $key => $value)
                                        <tr>
                                            <td>{{ $key }}</td>
                                            <td>{{ is_array($value) ? json_encode($value) : $value }}</td>
                                        </tr>
                                    @endforeach
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <!-- New Data -->
                    <div class="col-md-6">
                        <h6 class="text-success"><i class="fas fa-sync-alt"></i> New Data</h6>
                        <div class="table-responsive">
                            <table class="table table-bordered">
                                <thead class="table-success">
                                    <tr>
                                        <th>Key</th>
                                        <th>Value</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    @foreach(($activity->properties['attributes'] ?? []) as $key => $value)
                                        <tr>
                                            <td>{{ $key }}</td>
                                            <td>{{ is_array($value) ? json_encode($value) : $value }}</td>
                                        </tr>
                                    @endforeach
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    @endforeach

    <div class="mt-4">
        {{ $activities->links('pagination::bootstrap-5') }}
    </div>
</div>

<!-- Bootstrap + Material Design Scripts -->
<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/mdb-ui-kit/6.4.0/mdb.min.js"></script>
<script src="https://kit.fontawesome.com/your-fontawesome-kit.js" crossorigin="anonymous"></script>

</body>
</html>
