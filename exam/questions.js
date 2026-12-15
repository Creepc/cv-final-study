window.PAPER = [
  {
    "id": "01-1",
    "lesson": "01",
    "pics": [
      [
        "01-1",
        1859,
        295
      ],
      [
        "B",
        637,
        316
      ],
      [
        "G",
        637,
        309
      ],
      [
        "R",
        637,
        319
      ]
    ],
    "text": "1) RGB 영상을 읽어 와서 RGB 영상이 (b,g,r) 화소 단위로 저장되어 있음을 확인해 보자. 교재 166페이지의 예제 5.2.1을 실습한 후, 아래와 같이 B, G, R 채널이 있을 때 채널 merge함수 적용하면 어떻게 되는가? 그리고 적용전후의 형상(shape)은 어떻게 되는가?\n\nB채널\n1  2  3  4\n5  6  7  8\n\nG채널\n10 20 30 40\n50 60 70 80\n\nR채널\n11 12 13 14\n15 16 17 18"
  },
  {
    "id": "01-2",
    "lesson": "01",
    "pics": [
      [
        "01-2",
        1544,
        161
      ],
      [
        "B",
        637,
        316
      ],
      [
        "G",
        637,
        309
      ],
      [
        "R",
        637,
        319
      ]
    ],
    "text": "2) split_bgr[0], split_brg[0][0], split_brg[0][0][0], split_brg[1] 결과를 적으보자.\n\nB채널\n1  2  3  4\n5  6  7  8\n\nG채널\n10 20 30 40\n50 60 70 80\n\nR채널\n11 12 13 14\n15 16 17 18"
  },
  {
    "id": "01-3",
    "lesson": "01",
    "pics": [
      [
        "01-3",
        1433,
        154
      ],
      [
        "B",
        637,
        316
      ],
      [
        "G",
        637,
        309
      ],
      [
        "R",
        637,
        319
      ]
    ],
    "text": "3) merge_bgr[0], merge_bgr[0][0], merge_bgr[0][0][0] 결과를 적으보자.\n\nB채널\n1  2  3  4\n5  6  7  8\n\nG채널\n10 20 30 40\n50 60 70 80\n\nR채널\n11 12 13 14\n15 16 17 18"
  },
  {
    "id": "02-1",
    "lesson": "02",
    "pics": [
      [
        "02-1",
        1337,
        136
      ]
    ],
    "text": "1) x = [1, 2, 3], y=[4, 5, 6] 일 때, cv2.magnitude(x,y)의 결과는 무엇인가?"
  },
  {
    "id": "02-2",
    "lesson": "02",
    "pics": [
      [
        "02-2",
        1246,
        131
      ]
    ],
    "text": "2) x = [10, 2, 3], y=[4, 5, 6] 일 때, cv2.min(x,y)의 결과는 무엇인가?"
  },
  {
    "id": "02-3",
    "lesson": "02",
    "pics": [
      [
        "02-3",
        1294,
        127
      ]
    ],
    "text": "3) x = [10, 2, 3], y=[4, 5, 6] 일 때, cv2.absdiff(x,y)의 결과는 무엇인가?"
  },
  {
    "id": "02-4",
    "lesson": "02",
    "pics": [
      [
        "02-4",
        1740,
        785
      ]
    ],
    "text": "4) 영상 파일을 읽은 후, 픽셀 값이 아래와 같이 image 행렬에 저장되었다. 이 image 행렬에 cv2.flip(image,0)를 적용하면 결과가 어떻게 되는가? cv2.mean(image)를 적용하면 결과가 어떻게 되는가?\n\n1  6 11 16\n2  7 12 17\n3  8 13 18\n4  9 14 19\n5 10 15 20\n<image>"
  },
  {
    "id": "02-5",
    "lesson": "02",
    "pics": [
      [
        "02-5",
        1630,
        384
      ]
    ],
    "text": "5) 아래의 이미지 행렬에 cv2.sort(m, cv2.SORT_EVERY_ROW)를 적용하면 어떻게 되는가?\n\n20  6  1 16\n 2 70 12 17"
  },
  {
    "id": "07-1",
    "lesson": "03",
    "pics": [
      [
        "07-1",
        1369,
        664
      ]
    ],
    "text": "1. 입력 이미지의 밝기를 2배로 바꾸고 싶다. 아래 코드를 완성하시오.\n\ndef mat_access1(mat):\n    for i in range(mat.shape[0]):\n        for j in range(mat.shape[1]):\n            k = mat[i, j]\n            mat[i, j] = ____",
    "blanks": 1
  },
  {
    "id": "07-2",
    "lesson": "03",
    "pics": [
      [
        "07-2",
        1195,
        890
      ]
    ],
    "text": "2. 입력 이미지를 반전하려고 한다. 아래 코드를 완성하시오.\n\ndef pixel_access1(image):\n    image1 = np.zeros(image.shape[:2], image.dtype)\n    for i in range(image.shape[0]):\n        for j in range(image.shape[1]):\n            pixel = image[i,j]\n            image1[i, j] = ____\n    return image1",
    "blanks": 1
  },
  {
    "id": "07-3",
    "lesson": "03",
    "pics": [
      [
        "07-3",
        1441,
        470
      ]
    ],
    "text": "3. 입력 이미지에서 ROI 영역을 추출하고자 한다. 아래 코드를 완성하시오.\n\nimage = cv2.imread(\"images/pixel.jpg\", cv2.IMREAD_GRAYSCALE)\n(x,y), (w,h) = (180, 37), (15, 10)\nroi_img = image[____]",
    "blanks": 1
  },
  {
    "id": "08-4",
    "lesson": "04",
    "pics": [
      [
        "08-4",
        1428,
        810
      ],
      [
        "08-4fig",
        1068,
        1335
      ]
    ],
    "text": "4. 아래와 같이 두 입력 이미지를 합성하고자 한다. 코드를 완성하시오.\n\nimport numpy as np, cv2\n\nimage1 = cv2.imread(\"images/add1.jpg\", cv2.IMREAD_GRAYSCALE)\nimage2 = cv2.imread(\"images/add2.jpg\", cv2.IMREAD_GRAYSCALE)\n\n# 영상 합성\nalpha, beta = 0.6, 0.7\nadd_img3 = cv2.____(image1, ____, image2, ____, 0)\n\nimage1  기마상\nimage2  글자가 새겨진 건물\n\n합성 영상의 결과는 아래와 같다.\nadd_img3  기마상과 건물이 겹친 영상",
    "blanks": 3
  },
  {
    "id": "08-5",
    "lesson": "04",
    "pics": [
      [
        "08-5",
        1567,
        160
      ]
    ],
    "text": "5. 예제 6.3.5 (히스토그램 스트레칭)과 6.3.6(히스토그램 평활화)을 직접 실습해 본다."
  },
  {
    "id": "03-1",
    "lesson": "05",
    "pics": [
      [
        "03-1",
        1892,
        1144
      ],
      [
        "03-ref",
        1767,
        1202
      ],
      [
        "04-grid",
        923,
        855
      ]
    ],
    "text": "1. 아래에 주어진 입력 영상에 3x3 마스크를 사용해서 공간 필터링을 수행하시오. 결과 영상이 시각적으로 어떻게 보이는지 예상해 보시오\n\n입력 영상\n0 0 0 0 0\n0 0 0 0 0\n0 0 1 0 0\n0 0 0 0 0\n0 0 0 0 0\n\n마스크 (커널 또는 필터)\n1/9 1/9 1/9\n1/9 1/9 1/9\n1/9 1/9 1/9\n\n필터링 된 결과 영상\n□ □ □ □ □\n□ □ □ □ □\n□ □ □ □ □\n□ □ □ □ □\n□ □ □ □ □",
    "matrix": 5
  },
  {
    "id": "04-2",
    "lesson": "06",
    "pics": [
      [
        "04-2",
        1949,
        1091
      ],
      [
        "03-mask",
        492,
        426
      ],
      [
        "04-output",
        879,
        775
      ]
    ],
    "text": "2. 제로 패딩(Zero Padding)을 사용해서 컨볼루션(Convolution) 연산을 수행하시오. 필터는 1번과 동일하다.\n\n입력 영상\n0 0 0 0 0\n0 1 1 1 0\n0 1 1 1 0\n0 1 1 1 0\n0 0 0 0 0\n\n마스크 (커널 또는 필터)\n1/9 1/9 1/9\n1/9 1/9 1/9\n1/9 1/9 1/9\n\n필터링 된 결과 영상\n□ □ □ □ □\n□ □ □ □ □\n□ □ □ □ □\n□ □ □ □ □\n□ □ □ □ □",
    "matrix": 5
  },
  {
    "id": "05-3",
    "lesson": "07",
    "pics": [
      [
        "05-3",
        1870,
        2690
      ],
      [
        "06-src",
        1851,
        1889
      ]
    ],
    "text": "3. 교재 예제 7.1.1은 필터링을 구현한 코드이다. 소스코드를 분석하고 실행한 후, 컨볼루션(convolution) 연산과 필터링을 이해하시기 바란다.\n\nimport numpy as np, cv2, time\n\n# 회선 수행 함수 - 행렬 처리 방식(속도 면에서 유리)\ndef filter(image, mask):\n    rows, cols = image.shape[:2]\n    dst = np.zeros((rows, cols), np.float32)  # 회선 결과 저장 행렬\n    xcenter, ycenter = mask.shape[1]//2, mask.shape[0]//2  # 마스크 중심 좌표\n\n    for i in range(ycenter, rows - ycenter):  # 입력 행렬 반복 순회\n        for j in range(xcenter, cols - xcenter):\n            y1, y2 = i - ycenter, i + ycenter + 1  # 관심영역 높이 범위\n            x1, x2 = j - xcenter, j + xcenter + 1  # 관심영역 너비 범위\n            roi = image[y1:y2, x1:x2].astype(\"float32\")  # 관심영역 형변환\n\n            tmp = cv2.multiply(roi, mask)  # 회선 적용 - OpenCV 곱셈\n            dst[i, j] = cv2.sumElems(tmp)[0]  # 출력화소 저장\n    return dst  # 자료형 변환하여 반환\n\n# 회선 수행 함수 - 화소 직접 근접\ndef filter2(image, mask):\n    rows, cols = image.shape[:2]\n    dst = np.zeros((rows, cols), np.float32)  # 회선 결과 저장 행렬\n    xcenter, ycenter = mask.shape[1]//2, mask.shape[0]//2  # 마스크 중심 좌표\n\n    for i in range(ycenter, rows - ycenter):  # 입력 행렬 반복 순회\n        for j in range(xcenter, cols - xcenter):\n            sum = 0.0\n            for u in range(mask.shape[0]):  # 마스크 원소 순회\n                for v in range(mask.shape[1]):\n                    y, x = i + u - ycenter , j + v - xcenter\n                    sum += image[y, x] * mask[u, v]  # 회선 수식\n            dst[i, j] = sum\n    return dst\n\nimage = cv2.imread(\"images/filter_blur.jpg\", cv2.IMREAD_GRAYSCALE)  # 영상 읽기\nif image is None: raise Exception(\"영상파일 읽기 오류\")\n\n# 블러링 마스크 원소 지정\ndata = [1/9, 1/9, 1/9,\n        1/9, 1/9, 1/9,\n        1/9, 1/9, 1/9]\nmask = np.array(data, np.float32).reshape(3, 3)\nblur1 = filter(image, mask)  # 회선 수행 - 화소 직접 접근\nblur2 = filter2(image, mask)  # 회선 수행\n\ncv2.imshow(\"image\", image)\ncv2.imshow(\"blur1\", blur1.astype(\"uint8\"))\ncv2.imshow(\"blur2\", cv2.convertScaleAbs(blur1))\ncv2.waitKey(0)\n\n[실행 화면 그림] 왼쪽 image, 오른쪽 blur1"
  },
  {
    "id": "13-2",
    "lesson": "08",
    "pics": [
      [
        "13-2",
        1806,
        2264
      ]
    ],
    "text": "2. 아래는 필터링을 구현한 함수이다. 빈칸을 채워 넣으시오.\n\ndef filter(image, mask):\n    rows, cols = image.shape[:2]\n    dst = np.zeros((rows, cols), np.float32)  # 회선 결과 저장 행렬\n    xcenter, ycenter = mask.shape[1]//2, mask.shape[0]//2  # 마스크 중심 좌표\n\n    for i in range(ycenter, rows - ycenter):  # 입력 행렬 반복 순회\n        for j in range(xcenter, cols - xcenter):\n            y1, y2 = i - ycenter, i + ycenter + 1  # 관심영역 높이 범위\n            x1, x2 = j - xcenter, j + xcenter + 1  # 관심영역 너비 범위\n            roi = image[____].astype(\"float32\")  # 관심영역 형변환\n\n            tmp = cv2.____(roi, mask)\n            dst[i, j] = cv2.____(tmp)[0]\n    return dst  # 자료형 변환하여 반환\n\n# 회선 수행 함수 - 화소 직접 근접\ndef filter2(image, mask):\n    rows, cols = image.shape[:2]\n    dst = np.zeros((rows, cols), np.float32)  # 회선 결과 저장 행렬\n    xcenter, ycenter = mask.shape[1]//2, mask.shape[0]//2  # 마스크 중심 좌표\n\n    for i in range(ycenter, rows - ycenter):  # 입력 행렬 반복 순회\n        for j in range(xcenter, cols - xcenter):\n            sum = 0.0\n            for u in range(mask.shape[0]):  # 마스크 원소 순회\n                for v in range(mask.shape[1]):\n                    y, x = ____, ____\n                    sum += image[y, x] * mask[u, v]  # 회선 수식\n            dst[i, j] = sum\n    return dst",
    "blanks": 5
  },
  {
    "id": "09-1",
    "lesson": "09",
    "pics": [
      [
        "09-1",
        1400,
        1105
      ],
      [
        "09-output",
        922,
        873
      ]
    ],
    "text": "1. 아래에 주어진 입력 영상에 대해서 3x3 미디언 필터를 적용하시오.\n\n입력 영상\n 50  60  90  50 100\n100  90 200  50  30\n100 100 100 250 100\n100 100 150 150  50\n 30  90  80  70 160\n\n필터링 된 결과 영상\n□   □   □   □   □\n□   □   □   □   □\n□   □   □   □   □\n□   □   □   □   □\n□   □   □   □   □",
    "matrix": 5
  },
  {
    "id": "16-4",
    "lesson": "10",
    "pics": [
      [
        "16-4",
        1383,
        1121
      ],
      [
        "16-output",
        879,
        832
      ]
    ],
    "text": "4. 아래에 주어진 입력 영상에 대해서 3x3 미디언 필터를 적용하시오.\n\n입력 영상\n 50  60  90  50 100\n100  90 200  50  30\n100 100 100 250 100\n100 100 150 150  50\n 30  90  80  70 160\n\n필터링 된 결과 영상\n□   □   □   □   □\n□   □   □   □   □\n□   □   □   □   □\n□   □   □   □   □\n□   □   □   □   □",
    "matrix": 5
  },
  {
    "id": "11-5",
    "lesson": "11",
    "pics": [
      [
        "11-5",
        1702,
        2652
      ]
    ],
    "text": "문제 5. 아래 미디언 필터 코드를 분석해보자.\n\nimport numpy as np, cv2\n\ndef median_filter(image, ksize):\n    rows, cols = image.shape[:2]\n    dst = np.zeros((rows, cols), np.uint8)\n    center = ksize // 2  # 마스크 절반 크기\n\n    for i in range(center, rows - center):  # 입력 영상 순회\n        for j in range(center, cols - center):\n            y1, y2 = i - center, i + center + 1  # 마스크 높이 범위\n            x1, x2 = j - center, j + center + 1  # 마스크 너비 범위\n            mask = image[y1:y2, x1:x2].flatten()  # 마스크 영역\n\n            sort_mask = cv2.sort(mask, cv2.SORT_EVERY_COLUMN)  # 정렬 수행\n            dst[i, j] = sort_mask[sort_mask.size//2]  # 출력화소로 지정\n    return dst\n\ndef salt_pepper_noise(img, n):\n    h, w = img.shape[:2]\n    x, y = np.random.randint(0, w, n), np.random.randint(0, h, n)\n    noise = img.copy()\n    for (x,y) in zip(x,y):\n        noise[y, x] = 0 if np.random.rand() < 0.5 else 255\n    return noise\n\nimage = cv2.imread(\"images/median2.jpg\", cv2.IMREAD_GRAYSCALE)\nif image is None: raise Exception(\"영상파일 읽기 오류\")\n\nnoise = salt_pepper_noise(image, 500)\nmed_img1 = median_filter(noise, 3)  # 사용자 정의 함수\nmed_img2 = cv2.medianBlur(noise, 3)  # OpenCV 제공 함수\n\ncv2.imshow(\"image\", image),\ncv2.imshow(\"noise\", noise),\ncv2.imshow(\"median - User\", med_img1)\ncv2.imshow(\"median - OpenCV\", med_img2)\ncv2.waitKey(0)"
  },
  {
    "id": "10-2",
    "lesson": "12",
    "pics": [
      [
        "10-2",
        1239,
        671
      ]
    ],
    "text": "문제 2. 다음 중 미디언 필터가 효과적으로 제거할 수 있는 잡음은?\n\n① 가우시안 잡음(Gaussian Noise)\n② 소금-후추 잡음(Salt-and-Pepper Noise)\n③ 주기적 잡음(Periodic Noise)\n④ 양자화 잡음(Quantization Noise)",
    "options": [
      "①",
      "②",
      "③",
      "④"
    ]
  },
  {
    "id": "10-3",
    "lesson": "12",
    "pics": [
      [
        "10-3",
        1742,
        722
      ]
    ],
    "text": "문제 3. Unsharp Masking은 영상의 선명도를 향상시키기 위한 기법이다. 다음 중 Unsharp Masking의 처리 과정으로 가장 적절한 것은?\n\n① 원본 영상에서 블러링 영상을 뺀 결과를 원본 영상에 더한다.\n② 원본 영상에 블러링 영상을 더하여 영상을 부드럽게 만든다.\n③ 원본 영상에서 블러링 영상을 뺀 결과만을 출력한다.\n④ 원본 영상에 히스토그램 평활화를 적용한다.",
    "options": [
      "①",
      "②",
      "③",
      "④"
    ]
  },
  {
    "id": "10-4",
    "lesson": "12",
    "pics": [
      [
        "10-4",
        1739,
        668
      ]
    ],
    "text": "문제 4. Unsharp Masking에서 원본 영상의 픽셀값이 150이고, 블러링 영상의 동일 위치 픽셀값이 120이다. 다음 식을 적용했을 때 최종 픽셀값은 얼마인가?\n\n① 30    ② 120    ③ 150    ④ 180\n\ng(x, y) = f(x, y) + [f(x, y) − f̄(x, y)]",
    "options": [
      "①",
      "②",
      "③",
      "④"
    ]
  },
  {
    "id": "14-1",
    "lesson": "13",
    "pics": [
      [
        "14-1",
        1532,
        1220
      ]
    ],
    "text": "1. 아래 그림은 입력 영상(왼쪽)을 샤프닝한 결과 영상(오른쪽)이다.\n\n아래 필터 중에서 위와 같은 샤프닝 결과 영상을 얻기 위한 필터는 어떤 것인가?\n\n(a)\n0.05  0.1  0.05\n0.1   0.4  0.1\n0.05  0.1  0.05\n\n(b)\n 0  -1   0\n-1   5  -1\n 0  -1   0\n\n(c)\n 0  -1   0\n-1   4  -1\n 0  -1   0",
    "options": [
      "(a)",
      "(b)",
      "(c)"
    ]
  },
  {
    "id": "14-2",
    "lesson": "13",
    "pics": [
      [
        "14-2",
        1525,
        1229
      ]
    ],
    "text": "2. 아래 그림은 입력 영상(왼쪽)을 블러링한 결과 영상(오른쪽)이다.\n\n아래 필터 중에서 위와 같은 블러링 결과 영상을 얻기 위한 필터는 어떤 것인가?\n\n(a)\n0.05  0.1  0.05\n0.1   0.4  0.1\n0.05  0.1  0.05\n\n(b)\n 0  -1   0\n-1   5  -1\n 0  -1   0\n\n(c)\n 0  -1   0\n-1   4  -1\n 0  -1   0",
    "options": [
      "(a)",
      "(b)",
      "(c)"
    ]
  },
  {
    "id": "12-1",
    "lesson": "14",
    "pics": [
      [
        "12-1",
        1957,
        1747
      ]
    ],
    "text": "1. 아래 프리윗(Prewitt) 마스크를 적용한 결과는 (a)와 (b)중에 어떤 것인가? 수직 및 수평 방향에서 어떤 에지를 검출하는가?\n\n-1  0  1\n-1  0  1\n-1  0  1\n\n(a) dst1 - vertical mask\n(b) dst2 - horizontal mask",
    "options": [
      "(a)",
      "(b)"
    ]
  },
  {
    "id": "15-3",
    "lesson": "15",
    "pics": [
      [
        "15-3",
        1558,
        1600
      ],
      [
        "15-output",
        864,
        836
      ]
    ],
    "text": "3. 아래의 입력 영상에 3x3 필터링을 수행하시오. 즉, 컨볼루션 연산을 적용하시오.\n\n필터\n-1  0  1\n-1  0  1\n-1  0  1\n\n입력 영상\n100  100  100  50  50\n100  100  100  50  50\n100  100  100  50  50\n100  100  100  50  50\n100  100  100  50  50\n\n필터링 된 결과 영상\n□  □  □  □  □\n□  □  □  □  □\n□  □  □  □  □\n□  □  □  □  □\n□  □  □  □  □",
    "matrix": 5
  },
  {
    "id": "19-1",
    "lesson": "16",
    "pics": [
      [
        "19-1",
        1921,
        1241
      ]
    ],
    "text": "문제 1. LBP 특징 추출에서는 중심 픽셀의 밝기값을 임계값으로 설정하고, 주변 픽셀에 대한 문턱치 처리(Thresholding)를 통해 비트 시퀀스를 생성한다. 아래에 주어진 3×3 윈도우로부터 LBP 비트 시퀀스를 구하시오. 단, 그림에 표시된 최상위 비트(MSB) 위치에서 시작하여 반시계 방향으로 비트를 나열하시오.\n\n최상위비트\n     ↓\n75  77  77\n48  56  65\n21  22  26"
  },
  {
    "id": "17-1",
    "lesson": "17",
    "pics": [
      [
        "17-1",
        1854,
        182
      ],
      [
        "17-data",
        658,
        757
      ],
      [
        "17-ref",
        1837,
        1289
      ]
    ],
    "text": "이진화를 오츄 알고리즘\n\nT = arg min_{t∈{0,1,…,L−1}} v_within(t)\nv_within(t) = w₀(t)v₀(t) + w₁(t)v₁(t)\n\nw₀(t) = ∑_{i=0}^{t} ĥ(i)\nw₁(t) = ∑_{i=t+1}^{L−1} ĥ(i)\nμ₀(t) = (1/w₀(t)) ∑_{i=0}^{t} iĥ(i)\nμ₁(t) = (1/w₁(t)) ∑_{i=t+1}^{L−1} iĥ(i)\nv₀(t) = (1/w₀(t)) ∑_{i=0}^{t} ĥ(i)(i−μ₀(t))²\nv₁(t) = (1/w₁(t)) ∑_{i=t+1}^{L−1} ĥ(i)(i−μ₁(t))²\n\nĥ(i)는 정규화된 히스토그램이며, w₀(t) + w₁(t) = 1이다.\n평균과 분산 계산 시 가중치의 역수를 곱하는 것은 클래스별 히스토그램을 재정규화하기 위함이다.\n\n문제 1. 아래와 같이 그레이 이미지가 주어졌다고 가정하자. t를 0에서1씩 증가하면서 가장 작은 v_within(.)을 갖는 t값을 구한 후, 임계치가 적용된 이진화된 이미지를 구하시오.\n\n0  0  3  3\n0  1  2  3\n0  1  2  3\n0  0  3  3\n4×4 그레이스케일 영상 (L=4)",
    "matrix": 4
  },
  {
    "id": "18-1",
    "lesson": "18",
    "pics": [
      [
        "18-1",
        1738,
        2572
      ]
    ],
    "text": "문제. K-means 군집화 알고리즘\n다음과 같이 6개의 2차원 데이터가 주어져 있다. K-means 알고리즘을 적용하여 데이터를 2개의 클러스터(K = 2)로 분류하시오.\n\n데이터    x    y\nx₁        1    1\nx₂        1    3\nx₃        4    2\nx₄        6    4\nx₅        7    3\nx₆        8    5\n\n초기 클러스터 중심 벡터는 다음과 같다.\nμ₁ = (1, 1),  μ₂ = (4, 2)"
  }
];
