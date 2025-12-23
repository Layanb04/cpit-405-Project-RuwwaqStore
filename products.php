<?php
// api/products.php
// Aggregates furniture products from multiple public APIs and normalizes them.

header('Content-Type: application/json; charset=utf-8');

// Basic CORS (configure FRONTEND_ORIGIN in Render if you deploy frontend separately)
$origin = getenv('FRONTEND_ORIGIN');
if ($origin) {
  header('Access-Control-Allow-Origin: ' . $origin);
  header('Access-Control-Allow-Credentials: true');
  header('Access-Control-Allow-Headers: Content-Type');
  header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
}
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { exit; }

function fetch_json($url) {
  $context = stream_context_create([
    'http' => ['timeout' => 10],
    'ssl'  => ['verify_peer' => false, 'verify_peer_name' => false],
  ]);

  $json = @file_get_contents($url, false, $context);
  if ($json === false) return null;
  $data = json_decode($json, true);
  return is_array($data) ? $data : null;
}

function guess_arabic_fields($titleEn, $category) {
  $lower = strtolower($titleEn . ' ' . $category);

  $name_ar = 'قطعة أثاث عصرية';
  $desc_ar = 'قطعة أثاث عصرية مناسبة لمختلف ديكورات المنزل.';

  if (strpos($lower, 'chair') !== false) {
    $name_ar = 'كرسي أنيق';
    $desc_ar = 'كرسي مريح بتصميم عصري يناسب غرف الجلوس أو طاولة الطعام.';
  } elseif (strpos($lower, 'sofa') !== false || strpos($lower, 'couch') !== false) {
    $name_ar = 'كنبة عصرية';
    $desc_ar = 'كنبة مريحة بتصميم حديث تضيف لمسة فاخرة لغرفة المعيشة.';
  } elseif (strpos($lower, 'table') !== false || strpos($lower, 'desk') !== false) {
    $name_ar = 'طاولة أنيقة';
    $desc_ar = 'طاولة عملية بتصميم بسيط تناسب الاستخدام اليومي.';
  } elseif (strpos($lower, 'bed') !== false) {
    $name_ar = 'سرير مريح';
    $desc_ar = 'سرير مريح بتصميم أنيق يوفّر تجربة نوم هانئة.';
  } elseif (strpos($lower, 'lamp') !== false || strpos($lower, 'light') !== false) {
    $name_ar = 'مصباح ديكوري';
    $desc_ar = 'مصباح إضاءة لطيف يضفي أجواء دافئة على المكان.';
  }

  return [$name_ar, $desc_ar];
}

function map_dummy_products($data, $storeName) {
  if (!is_array($data)) return [];
  $list = isset($data['products']) ? $data['products'] : $data;

  $result = [];
  foreach ($list as $p) {
    if (!is_array($p)) continue;

    $price = isset($p['price']) ? (float)$p['price'] : 0;
    $priceSar = (int)round($price * 3.75);

    $image = $p['thumbnail'] ?? null;
    if (!$image && isset($p['images'][0])) $image = $p['images'][0];

    // If image isn't a full URL, send empty and let the frontend use its local placeholder
    if (!$image || strpos($image, 'http') !== 0) $image = '';

    $category = $p['category'] ?? '';
    $idPart = $p['id'] ?? uniqid();

    [$name_ar, $desc_ar] = guess_arabic_fields($p['title'] ?? '', $category);

    $result[] = [
      'id' => $storeName . '-' . $idPart,
      'store' => $storeName,
      'name_en' => $p['title'] ?? '',
      'name_ar' => $name_ar,
      'price_sar' => $priceSar,
      'image' => $image,
      'category' => $category,
      'description_en' => $p['description'] ?? '',
      'description_ar' => $desc_ar,
    ];
  }

  return $result;
}

$limit = isset($_GET['limit']) ? max(1, min(500, (int)$_GET['limit'])) : 200;
$requestId = $_GET['id'] ?? null;

// Real furniture-related endpoints
$dataFurniture = fetch_json('https://dummyjson.com/products/category/furniture?limit=100');
$store1 = map_dummy_products($dataFurniture, 'Global Furniture Store');

$dataDecor = fetch_json('https://dummyjson.com/products/category/home-decoration?limit=100');
$store2 = map_dummy_products($dataDecor, 'Home Decor Hub');

$baseProducts = array_merge($store1, $store2);

if (empty($baseProducts)) {
  $fallback = [
    [
      'id' => 'local-1',
      'store' => 'روّاق للمفروشات',
      'name_en' => 'Modern Sofa',
      'name_ar' => 'كنبة عصرية',
      'price_sar' => 1899,
      'image' => '',
      'category' => 'furniture',
      'description_en' => 'A modern sofa piece.',
      'description_ar' => 'كنبة مريحة بتصميم حديث تضيف لمسة فاخرة لغرفة المعيشة.',
    ],
  ];

  if ($requestId) {
    echo json_encode($fallback[0], JSON_UNESCAPED_UNICODE);
  } else {
    echo json_encode($fallback, JSON_UNESCAPED_UNICODE);
  }
  exit;
}

$all = $baseProducts;

// Create extra variants so the homepage looks full
$targetCount = max($limit, 160);
$extraStoreNames = [
  'معرض الرياض للأثاث',
  'روّاق بلس',
  'غرفة الأحلام',
  'لمسات الديكور',
  'بيوت مودرن',
  'مفروشات جدة',
  'سوق الأثاث',
];

if (count($all) < $targetCount) {
  $variants = [];
  $baseCount = count($baseProducts);
  $storeCount = count($extraStoreNames);
  $i = 0;

  while (count($all) + count($variants) < $targetCount) {
    $src = $baseProducts[$i % $baseCount];
    $storeName = $extraStoreNames[$i % $storeCount];

    $factor = 0.82 + (($i % 9) * 0.04); // 0.82 .. 1.14
    $variantPrice = max(100, (int)round($src['price_sar'] * $factor));

    $variants[] = [
      'id' => $src['id'] . '-v' . $i,
      'store' => $storeName,
      'name_en' => $src['name_en'],
      'name_ar' => $src['name_ar'],
      'price_sar' => $variantPrice,
      'image' => $src['image'],
      'category' => $src['category'],
      'description_en' => $src['description_en'],
      'description_ar' => $src['description_ar'],
    ];
    $i++;
  }

  $all = array_merge($all, $variants);
}

// If requesting a single product by id, return it
if ($requestId) {
  foreach ($all as $p) {
    if ((string)$p['id'] === (string)$requestId) {
      echo json_encode($p, JSON_UNESCAPED_UNICODE);
      exit;
    }
  }
  http_response_code(404);
  echo json_encode(['error' => 'Not found'], JSON_UNESCAPED_UNICODE);
  exit;
}

echo json_encode(array_slice($all, 0, $limit), JSON_UNESCAPED_UNICODE);
