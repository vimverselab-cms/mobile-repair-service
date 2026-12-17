/* ============================================================
   CIRCUIT BENCH — content data
   Services, brands, issues, statuses, reviews and the asset
   links used across the theme. Prices are INDICATIVE ranges.
   ============================================================ */
(function () {
  'use strict';

  var U = 'https://images.unsplash.com/photo-';
  var Q = '?w=900&q=75&auto=format&fit=crop';

  /* ---------------- brands ---------------- */
  window.BRANDS = [
    { id: 'apple', name: 'Apple', devices: ['phone', 'tablet', 'laptop'], models: ['iPhone 11', 'iPhone 11 Pro', 'iPhone 12', 'iPhone 12 Pro Max', 'iPhone 13', 'iPhone 14', 'iPhone 15', 'iPhone 16', 'iPad 9th Gen', 'iPad Air 5', 'MacBook Air M1', 'MacBook Pro 14'] },
    { id: 'samsung', name: 'Samsung', devices: ['phone', 'tablet', 'laptop'], models: ['Galaxy A14', 'Galaxy A24', 'Galaxy A34', 'Galaxy A54', 'Galaxy S21', 'Galaxy S22', 'Galaxy S23', 'Galaxy S24', 'Galaxy Tab A8', 'Galaxy Tab S8', 'Galaxy Book 2'] },
    { id: 'xiaomi', name: 'Xiaomi', devices: ['phone', 'tablet'], models: ['Redmi Note 10', 'Redmi Note 12', 'Redmi Note 13', 'Redmi 12C', 'Poco X5', 'Xiaomi 13', 'Redmi Pad', 'Xiaomi Pad 6'] },
    { id: 'realme', name: 'Realme', devices: ['phone', 'tablet'], models: ['C53', 'C55', '9 Pro', '11 Pro', 'Narzo 60', 'Realme Pad'] },
    { id: 'oppo', name: 'Oppo', devices: ['phone', 'tablet'], models: ['A17', 'A58', 'A78', 'Reno 8', 'Reno 11', 'Oppo Pad'] },
    { id: 'vivo', name: 'Vivo', devices: ['phone', 'tablet'], models: ['Y17s', 'Y27', 'Y36', 'V27', 'X90', 'Vivo Pad'] },
    { id: 'oneplus', name: 'OnePlus', devices: ['phone', 'tablet'], models: ['Nord CE 3', 'Nord 3', 'OnePlus 9', '10 Pro', 'OnePlus 12', 'OnePlus Pad'] },
    { id: 'huawei', name: 'Huawei', devices: ['phone', 'tablet', 'laptop'], models: ['Nova 11i', 'Y9a', 'P40', 'Mate 40', 'MatePad 11', 'MateBook D14'] },
    { id: 'infinix', name: 'Infinix', devices: ['phone'], models: ['Hot 30', 'Hot 40', 'Note 30', 'Note 40', 'Zero 30'] },
    { id: 'tecno', name: 'Tecno', devices: ['phone'], models: ['Spark 10', 'Spark 20', 'Camon 20', 'Camon 30', 'Pova 5'] },
    { id: 'nokia', name: 'Nokia', devices: ['phone'], models: ['G21', 'G22', 'G42', 'C32'] },
    { id: 'walton', name: 'Walton', devices: ['phone'], models: ['Primo N5', 'Primo R8', 'Primo RX8', 'Primo HM6'] },
    { id: 'symphony', name: 'Symphony', devices: ['phone'], models: ['Z45', 'Z60', 'Innova 30', 'Helio 40'] },
    { id: 'google', name: 'Google', devices: ['phone'], models: ['Pixel 6a', 'Pixel 7', 'Pixel 8', 'Pixel 8 Pro'] },
    { id: 'asus', name: 'Asus', devices: ['phone', 'laptop'], models: ['Zenfone 10', 'ROG Phone 7', 'Vivobook 15', 'Zenbook 14'] },
    { id: 'lenovo', name: 'Lenovo', devices: ['tablet', 'laptop'], models: ['Tab M10', 'IdeaPad 3', 'IdeaPad Slim 5', 'ThinkPad T14', 'Legion 5'] },
    { id: 'hp', name: 'HP', devices: ['laptop'], models: ['Pavilion 15', 'Victus 15', 'EliteBook 840', 'ProBook 450'] },
    { id: 'dell', name: 'Dell', devices: ['laptop'], models: ['Inspiron 15', 'Latitude 5420', 'XPS 13', 'Vostro 3510'] }
  ];

  /* ---------------- issues ---------------- */
  window.ISSUES = [
    { id: 'screen', label: 'Cracked screen', icon: 'smartphone', applies: ['phone', 'tablet'] },
    { id: 'battery', label: 'Battery drains fast', icon: 'battery-charging', applies: ['phone', 'tablet', 'laptop'] },
    { id: 'charging', label: 'Not charging', icon: 'plug-zap', applies: ['phone', 'tablet', 'laptop'] },
    { id: 'camera', label: 'Camera blurry', icon: 'camera', applies: ['phone', 'tablet'] },
    { id: 'speaker', label: 'Speaker quiet', icon: 'volume-2', applies: ['phone', 'tablet', 'laptop'] },
    { id: 'mic', label: 'Mic not working', icon: 'mic', applies: ['phone', 'tablet', 'laptop'] },
    { id: 'back-glass', label: 'Back glass broken', icon: 'layers', applies: ['phone', 'tablet'] },
    { id: 'water', label: 'Water damage', icon: 'droplets', applies: ['phone', 'tablet', 'laptop'] },
    { id: 'no-power', label: 'No power / dead', icon: 'power-off', applies: ['phone', 'tablet', 'laptop'] },
    { id: 'software', label: 'Bootloop / software', icon: 'terminal', applies: ['phone', 'tablet', 'laptop'] },
    { id: 'data', label: 'Data recovery', icon: 'hard-drive-download', applies: ['phone', 'laptop'] },
    { id: 'keyboard', label: 'Keys not working', icon: 'keyboard', applies: ['laptop'] },
    { id: 'hinge', label: 'Hinge / lid damage', icon: 'laptop', applies: ['laptop'] },
    { id: 'overheat', label: 'Overheating', icon: 'thermometer', applies: ['phone', 'tablet', 'laptop'] }
  ];

  /* ---------------- statuses ---------------- */
  window.STATUSES = [
    { id: 'received', label: 'Received', icon: 'inbox', note: 'Your device is logged in at the bench and photographed for the job card.' },
    { id: 'diagnosing', label: 'Diagnosing', icon: 'stethoscope', note: 'A technician opens the device and confirms the actual fault and part grade.' },
    { id: 'awaiting', label: 'Awaiting approval', icon: 'message-circle-question', note: 'You get the confirmed price on WhatsApp. Work starts only after you say yes.' },
    { id: 'approved', label: 'Approved', icon: 'thumbs-up', note: 'Approval received. The part is reserved and the repair is queued.' },
    { id: 'repairing', label: 'Repairing', icon: 'wrench', note: 'Your device is on the bench now. Sensitive repairs are done under magnification.' },
    { id: 'testing', label: 'Testing', icon: 'activity', note: 'Screen touch, cameras, sensors, charging and battery health are re-checked.' },
    { id: 'ready', label: 'Ready', icon: 'package-check', note: 'Ready for pickup or rider handover. Warranty card is issued with the device.' },
    { id: 'delivered', label: 'Delivered', icon: 'badge-check', note: 'Handed over and signed for. Warranty runs from this date.' }
  ];

  /* ---------------- services ---------------- */
  window.SERVICES = [
    {
      id: 'screen-replacement',
      title: 'Screen replacement',
      titleBn: 'ডিসপ্লে পরিবর্তন',
      device: 'phone',
      issues: ['screen'],
      image: U + '1746005718004-1f992c399428' + Q,
      priceFrom: 4500, priceTo: 18500,
      minutes: 90, warrantyDays: 90,
      summary: 'Cracked glass, dead touch, green lines or a black patch — we fit a tested display assembly and calibrate touch before handover.',
      includes: ['Display assembly with digitiser', 'Touch and multi-touch calibration', 'Adhesive gasket reseal', 'True-tone / brightness check where supported'],
      excludes: ['Frame replacement when the chassis is bent', 'Water damage found under the shield', 'Face ID / fingerprint re-pairing on paired parts'],
      compatible: ['iPhone 11', 'iPhone 12', 'iPhone 13', 'Galaxy A54', 'Redmi Note 12', 'Pixel 7'],
      symptoms: ['Cracked glass but touch works', 'Dead touch area', 'Green or pink lines', 'Black blotches or ink spots'],
      faq: [
        { q: 'Will the new screen keep my colours?', a: 'We source the grade you approve in the estimate. Original-equivalent panels keep colour and brightness close to factory; budget panels can be slightly cooler.' },
        { q: 'Can you save my data during a screen change?', a: 'A screen swap does not touch storage. We still recommend a backup before any repair, because handling a damaged device always carries some risk.' },
        { q: 'How long does it take?', a: 'Most phone screens are done in 90 minutes at the bench. Laptop and tablet panels are quoted at 3–24 hours depending on part availability.' }
      ]
    },
    {
      id: 'battery-replacement',
      title: 'Battery replacement',
      titleBn: 'ব্যাটারি পরিবর্তন',
      device: 'phone',
      issues: ['battery', 'overheat'],
      image: U + '1639776739505-1e55563c9938' + Q,
      priceFrom: 1800, priceTo: 6500,
      minutes: 45, warrantyDays: 90,
      summary: 'Phone shutting down at 30%, swelling or charging slowly? We test health first, then fit a new cell only if the numbers justify it.',
      includes: ['Battery health report before and after', 'New lithium cell with protection board', 'Charging port and cable check', 'Charge-cycle test'],
      excludes: ['Motherboard-level charging faults', 'Liquid damage repair', 'Swollen battery disposal fee'],
      compatible: ['iPhone 11', 'iPhone 12', 'iPhone 13', 'Galaxy A34', 'Redmi Note 13', 'Realme C55'],
      symptoms: ['Drops from 40% to 0%', 'Swollen back cover', 'Gets hot while charging', 'Needs charging twice a day'],
      faq: [
        { q: 'Is the battery original?', a: 'We quote two grades: original-equivalent and budget. Both come with the same 90-day parts warranty and the health reading is shown before you pay.' },
        { q: 'Will battery health show 100%?', a: 'On most Android phones yes. Some iPhones show a “genuine part” notice unless the cell is paired by Apple — we tell you before the repair.' },
        { q: 'Do I need an appointment?', a: 'No. Battery jobs are usually walk-in and take under an hour; pickup riders follow the slot you choose when booking.' }
      ]
    },
    {
      id: 'charging-port',
      title: 'Charging port repair',
      titleBn: 'চার্জিং পোর্ট মেরামত',
      device: 'phone',
      issues: ['charging'],
      image: U + '1639776739297-f7e1f21526f4' + Q,
      priceFrom: 1200, priceTo: 4200,
      minutes: 60, warrantyDays: 90,
      summary: 'Loose cable, only charges at an angle, or no charging at all. We clean, re-solder or replace the port depending on what the meter shows.',
      includes: ['Port cleaning and pin inspection', 'Charging IC and cable test', 'Port replacement where needed', 'Fast-charge verification'],
      excludes: ['Battery replacement', 'Liquid-damaged charging IC rebuild', 'Waterproof reseal guarantee'],
      compatible: ['iPhone 11', 'iPhone 12', 'Galaxy A24', 'Redmi Note 10', 'Oppo A58', 'Vivo Y27'],
      symptoms: ['Charges only at an angle', 'Cable falls out', 'Slow charging warning', 'No charging at all'],
      faq: [
        { q: 'Can lint cause this?', a: 'Often yes. A pocket-lint clean is 10 minutes and we will tell you honestly when a clean is enough instead of selling a port.' },
        { q: 'Do you replace the flex or solder a new port?', a: 'It depends on the model. Flex-mounted ports are swapped; soldered ports are reworked under magnification and tested for 30 minutes.' },
        { q: 'Is water resistance restored?', a: 'No repair restores factory water resistance. We reseal the gasket but never claim an IP rating after opening a device.' }
      ]
    },
    {
      id: 'camera-repair',
      title: 'Camera replacement',
      titleBn: 'ক্যামেরা মেরামত',
      device: 'phone',
      issues: ['camera'],
      image: U + '1747409864642-c7150b97bef9' + Q,
      priceFrom: 1500, priceTo: 7800,
      minutes: 70, warrantyDays: 90,
      summary: 'Blurry photos, shaking focus, black preview or cracked lens glass. We replace the module and check every lens in the camera app.',
      includes: ['Front or rear module replacement', 'Lens glass replacement', 'Focus and stabilisation test', 'Photo and video sample check'],
      excludes: ['Camera software / firmware faults', 'Motherboard connector rebuild', 'Cosmetic scratches on the glass'],
      compatible: ['iPhone 11', 'iPhone 13', 'Galaxy S22', 'Xiaomi 13', 'OnePlus Nord 3', 'Pixel 7'],
      symptoms: ['Blurry or hazy photos', 'Camera shakes', 'Black preview screen', 'Cracked lens glass'],
      faq: [
        { q: 'Will portrait mode still work?', a: 'On models that pair camera modules, a non-paired module can disable some modes. We confirm the exact behaviour for your model in the diagnosis.' },
        { q: 'Can you fix only the glass?', a: 'Yes when only the outer lens is cracked and the module still focuses. That is the cheaper option and we will offer it first.' },
        { q: 'Do you test all lenses?', a: 'Every rear lens, the front camera, flash, and video stabilisation are checked before the device leaves the bench.' }
      ]
    },
    {
      id: 'speaker-mic',
      title: 'Speaker & mic repair',
      titleBn: 'স্পিকার ও মাইক মেরামত',
      device: 'phone',
      issues: ['speaker', 'mic'],
      image: U + '1653548147626-d3ca2bd24cb6' + Q,
      priceFrom: 900, priceTo: 3800,
      minutes: 60, warrantyDays: 90,
      summary: 'Muffled calls, no ringtone or the other side cannot hear you. We test each speaker and mic separately before replacing anything.',
      includes: ['Earpiece, loudspeaker and mic test', 'Mesh and grille cleaning', 'Module or flex replacement', 'Call and recording test'],
      excludes: ['Audio IC repair on the motherboard', 'Water damage corrosion cleaning', 'Software volume limits'],
      compatible: ['iPhone 11', 'iPhone 12', 'Galaxy A14', 'Redmi Note 12', 'Infinix Hot 40', 'Tecno Spark 20'],
      symptoms: ['Caller cannot hear me', 'Speaker crackles', 'No ringtone', 'Voice notes are silent'],
      faq: [
        { q: 'Is it dust or a broken part?', a: 'A blocked mesh causes most quiet-speaker complaints. Cleaning is attempted first and only charged as part of the repair if a module is replaced.' },
        { q: 'Will my call quality change?', a: 'A replaced module is tested with a real call and a voice recording. We keep the old part for you to inspect.' },
        { q: 'Can water cause this?', a: 'Yes, and water-damaged audio faults can return. We quote those separately after cleaning the board.' }
      ]
    },
    {
      id: 'back-glass',
      title: 'Back glass & housing',
      titleBn: 'ব্যাক গ্লাস পরিবর্তন',
      device: 'phone',
      issues: ['back-glass'],
      image: U + '1746017302150-5d0b8fdf8429' + Q,
      priceFrom: 2200, priceTo: 9500,
      minutes: 120, warrantyDays: 90,
      summary: 'Shattered rear glass with a razor-sharp edge. We remove the old panel with heat, clean the frame and bond a new panel with new adhesive.',
      includes: ['Rear glass removal and frame clean', 'New adhesive gasket', 'Camera lens ring check', 'Wireless charging test where supported'],
      excludes: ['Bent frame straightening', 'Water-damaged internals', 'Colour mismatch on discontinued models'],
      compatible: ['iPhone 11', 'iPhone 12 Pro Max', 'iPhone 14', 'Galaxy S23', 'Xiaomi 13', 'OnePlus 11'],
      symptoms: ['Cracked rear panel', 'Sharp edges', 'Camera ring loose', 'Wireless charging stopped'],
      faq: [
        { q: 'Can you match my colour?', a: 'For current models usually yes. For older or rare colours we show the closest available shade before starting.' },
        { q: 'Does it need a full teardown?', a: 'Often yes, because heat and prying can damage the battery and coils. We quote the teardown labour in the range you see.' },
        { q: 'Is the new glass original?', a: 'It is original-equivalent, not OEM. The warranty covers fitment and adhesion for 90 days.' }
      ]
    },
    {
      id: 'water-damage',
      title: 'Water damage service',
      titleBn: 'পানি পরা ডিভাইস সার্ভিস',
      device: 'phone',
      issues: ['water'],
      image: U + '1541867728-e0d5a7d056e7' + Q,
      priceFrom: 2500, priceTo: 12000,
      minutes: 4320, warrantyDays: 30,
      summary: 'Board-level cleaning, corrosion removal and a 72-hour dry. We quote only after the board is opened — water damage is never a fixed price.',
      includes: ['Full teardown and ultrasonic clean', 'Corrosion inspection under magnification', '72-hour controlled dry', 'Post-clean power and function test'],
      excludes: ['Guaranteed data survival', 'Replacing every corroded component', 'Cosmetic damage from the liquid'],
      compatible: ['iPhone 11', 'iPhone 13', 'Samsung A54', 'Samsung S22', 'Xiaomi Redmi Note 13', 'OnePlus Nord 3'],
      symptoms: ['Fell in water', 'Screen fogged inside', 'Turns on then off', 'Charging stopped after spill'],
      faq: [
        { q: 'Should I charge it to test?', a: 'No. Powering a wet board causes short circuits. Keep it off, do not shake it, and bring it in as soon as possible.' },
        { q: 'Can you guarantee it will work?', a: 'No honest workshop can. We give a success estimate after opening the device and only charge the diagnosis fee if it is not viable.' },
        { q: 'How long does it take?', a: 'Usually 3 working days for cleaning and drying, sometimes longer if replacement components are needed.' }
      ]
    },
    {
      id: 'motherboard',
      title: 'No-power & motherboard',
      titleBn: 'মাদারবোর্ড মেরামত',
      device: 'phone',
      issues: ['no-power', 'overheat'],
      image: U + '1651340550839-3b295d930048' + Q,
      priceFrom: 3500, priceTo: 15000,
      minutes: 2880, warrantyDays: 30,
      summary: 'Dead board, shorted rail or a phone that only boots when warm. Micro-soldering is done under the microscope with a current-draw report.',
      includes: ['Current-draw diagnosis', 'Schematic-level fault finding', 'Micro-soldering and rail repair', 'Board clean and re-test'],
      excludes: ['Data recovery guarantees', 'Water-damaged board rebuilds', 'Cosmetic work on the housing'],
      compatible: ['iPhone 11', 'iPhone 12', 'Samsung S21', 'Xiaomi Redmi Note 12', 'OnePlus 9', 'Google Pixel 6a'],
      symptoms: ['No display, no vibration', 'Boots only when warm', 'Heats up with no display', 'Charging symbol only'],
      faq: [
        { q: 'Is a motherboard repair worth it?', a: 'It usually costs less than a new device, but it takes 2–5 days. We give a go / no-go decision after diagnosis and you approve the final price.' },
        { q: 'Do you have schematics?', a: 'For most common models yes. For rare boards we diagnose by measurement and tell you upfront when a schematic is unavailable.' },
        { q: 'What if the board is unrepairable?', a: 'You pay only the diagnosis fee, the device is returned as-is, and we document the measurements in the job card.' }
      ]
    },
    {
      id: 'software-flash',
      title: 'Software flashing & unlock',
      titleBn: 'সফটওয়্যার ফ্ল্যাশ',
      device: 'phone',
      issues: ['software'],
      image: U + '1746005514011-ea00280f3b6e' + Q,
      priceFrom: 800, priceTo: 2500,
      minutes: 120, warrantyDays: 30,
      summary: 'Bootloop, forgotten pattern, stuck on logo or a failed update. We flash the correct firmware for your exact variant and keep data where possible.',
      includes: ['Firmware identification by model code', 'Official firmware flash', 'Bootloader / account check', 'Post-flash function test'],
      excludes: ['iCloud / Google account bypass', 'Data recovery from a dead chip', 'Rooting or custom ROM installs'],
      compatible: ['Galaxy A14', 'Redmi Note 12', 'Realme C53', 'Infinix Hot 30', 'Oppo A17', 'Vivo Y17s'],
      symptoms: ['Stuck on logo', 'Forgotten pattern', 'Software update failed', 'Apps keep crashing'],
      faq: [
        { q: 'Will flashing erase my data?', a: 'Usually yes. We attempt a data-safe boot first; if a full flash is required you are told clearly before we proceed.' },
        { q: 'Can you remove a Google account?', a: 'No. We only service devices the owner can unlock or prove ownership of. Bring the purchase receipt if available.' },
        { q: 'Is the firmware official?', a: 'We use the manufacturer firmware for your regional model code. Custom ROMs are outside this service.' }
      ]
    },
    {
      id: 'tablet-screen',
      title: 'Tablet glass & digitiser',
      titleBn: 'ট্যাবলেট ডিসপ্লে',
      device: 'tablet',
      issues: ['screen', 'back-glass'],
      image: U + '1585790050230-5dd28404ccb9' + Q,
      priceFrom: 5500, priceTo: 16500,
      minutes: 180, warrantyDays: 90,
      summary: 'Cracked iPad or Android tablet glass with ghost touch. We replace the digitiser or full assembly and re-bond it to the frame.',
      includes: ['Glass or full assembly replacement', 'Ghost-touch test', 'Frame clean and re-bond', 'Apple Pencil / stylus test where supported'],
      excludes: ['Bent aluminium shell straightening', 'Water damage inside the panel', 'Housing colour matching'],
      compatible: ['iPad 9th Gen', 'iPad Air 5', 'Galaxy Tab A8', 'Galaxy Tab S8', 'Redmi Pad', 'Lenovo Tab M10'],
      symptoms: ['Cracked corners', 'Ghost touches', 'Lines across the panel', 'Touch dead in one area'],
      faq: [
        { q: 'Is the glass and LCD one part?', a: 'On most iPads yes, which is why the range is wide. Some Android tablets have a separate digitiser and cost less.' },
        { q: 'How long do I lose the tablet?', a: 'Usually same day if the part is in stock, otherwise 24–48 hours for the model-specific panel.' },
        { q: 'Will it still work with my stylus?', a: 'We test the stylus after the repair. Non-OEM digitisers can reduce pressure sensitivity on some models.' }
      ]
    },
    {
      id: 'laptop-screen',
      title: 'Laptop screen replacement',
      titleBn: 'ল্যাপটপ স্ক্রিন',
      device: 'laptop',
      issues: ['screen', 'hinge'],
      image: U + '1721333089073-215a56fd710c' + Q,
      priceFrom: 7500, priceTo: 24000,
      minutes: 240, warrantyDays: 90,
      summary: 'Cracked LCD, flickering panel or black screen with an external monitor working. We match panel size, resolution and connector before ordering.',
      includes: ['Panel matching by model and connector', 'Bezel and hinge inspection', 'Backlight and cable test', 'Colour and dead-pixel check'],
      excludes: ['Hinge replacement if the chassis is cracked', 'GPU reballing', 'Data transfer to a new machine'],
      compatible: ['MacBook Air M1', 'HP Pavilion 15', 'Dell Inspiron 15', 'Lenovo IdeaPad 3', 'Asus Vivobook 15', 'ThinkPad T14'],
      symptoms: ['Cracked LCD', 'Flickering or lines', 'Black screen, external works', 'White spots or pressure marks'],
      faq: [
        { q: 'Do you need the laptop first?', a: 'Yes. The panel model is printed on the back of the LCD, so we confirm it in the shop before ordering an exact match.' },
        { q: 'Can I upgrade to a better panel?', a: 'Sometimes — if the connector and lid support it. We only confirm after checking the board, and never promise it upfront.' },
        { q: 'How long does it take?', a: 'Usually 4–24 hours when the panel is in stock in Dhaka. Rare panels can take 3–5 days.' }
      ]
    },
    {
      id: 'laptop-battery',
      title: 'Laptop battery & charging',
      titleBn: 'ল্যাপটপ ব্যাটারি',
      device: 'laptop',
      issues: ['battery', 'charging', 'overheat'],
      image: U + '1769085794153-54fd3d57efaf' + Q,
      priceFrom: 3500, priceTo: 11500,
      minutes: 120, warrantyDays: 90,
      summary: 'Plugged in but not charging, swelling trackpad or 20 minutes of backup. We test the charger, port and cells before replacing the pack.',
      includes: ['Charger and DC jack test', 'Battery health reading', 'New battery pack', 'Charge and discharge test'],
      excludes: ['Motherboard charging circuit repair', 'Swollen cells with board damage', 'OEM warranty claims'],
      compatible: ['MacBook Air M1', 'MacBook Pro 14', 'HP Victus 15', 'Dell Latitude 5420', 'Lenovo ThinkPad T14', 'Asus Zenbook 14'],
      symptoms: ['Not charging', 'Swollen trackpad', 'Battery drains in minutes', 'Works only on charger'],
      faq: [
        { q: 'Is the battery new or refurbished?', a: 'We quote new aftermarket packs with a 90-day warranty. Original packs are quoted separately when available.' },
        { q: 'Will you reset the battery counter?', a: 'On models that support it, yes. Some vendors require their own service tool; we tell you if the counter cannot be reset.' },
        { q: 'Can I keep using it while swollen?', a: 'No. A swollen pack can damage the trackpad and is a fire risk. Bring it in and we will isolate the pack.' }
      ]
    },
    {
      id: 'laptop-keyboard',
      title: 'Keyboard & palmrest',
      titleBn: 'কীবোর্ড ও পামরেস্ট',
      device: 'laptop',
      issues: ['keyboard', 'hinge'],
      image: U + '1788025487883-c59e1f8edcaa' + Q,
      priceFrom: 2800, priceTo: 9000,
      minutes: 240, warrantyDays: 90,
      summary: 'Dead keys, sticky spill damage or a cracked palmrest. We replace the keyboard module or the full top case depending on the model.',
      includes: ['Key-by-key test', 'Keyboard or top-case replacement', 'Backlight check', 'Typing and shortcut test'],
      excludes: ['Motherboard keyboard-controller faults', 'Liquid corrosion on the board', 'Custom keycap colouring'],
      compatible: ['MacBook Air M1', 'HP Pavilion 15', 'Dell Inspiron 15', 'Lenovo IdeaPad Slim 5', 'Asus Vivobook 15', 'Acer Aspire 5'],
      symptoms: ['Some keys dead', 'Keys repeat', 'Spill damage', 'Cracked palmrest'],
      faq: [
        { q: 'Can you replace a single key?', a: 'For scissor keys we can often replace the keycap and clip. Full rows or spill damage need the whole module.' },
        { q: 'Is the keyboard part of the top case?', a: 'On many thin laptops yes, which is why the price range is wide. We confirm the part structure before you approve.' },
        { q: 'Will it be the same layout?', a: 'We match the layout (US/UK/Bangla) and backlight option. Non-standard layouts are quoted after checking availability.' }
      ]
    },
    {
      id: 'data-recovery',
      title: 'Data recovery',
      titleBn: 'ডেটা রিকভারি',
      device: 'laptop',
      issues: ['data', 'no-power'],
      image: U + '1531492746076-161ca9bcad58' + Q,
      priceFrom: 3000, priceTo: 20000,
      minutes: 4320, warrantyDays: 30,
      summary: 'Dead drive, deleted files or a laptop that will not boot. Logical recovery is attempted first; chip-off recovery is quoted separately.',
      includes: ['Drive health and SMART check', 'Logical file recovery attempt', 'Recovered data on your own drive', 'Written recovery report'],
      excludes: ['Guaranteed 100% recovery', 'Clean-room platter swaps in-house', 'Password or encryption bypass'],
      compatible: ['Seagate / WD 2.5" HDD', 'Samsung / Kingston SSD', 'MacBook SSD (soldered)', 'NVMe drives', 'SD cards', 'USB flash drives'],
      symptoms: ['Drive not detected', 'Deleted files', 'Clicking hard drive', 'Laptop will not boot'],
      faq: [
        { q: 'Is recovery guaranteed?', a: 'No. We assess the drive first and tell you the realistic chance. You pay the assessment fee even if nothing is recoverable.' },
        { q: 'Do you open the drive?', a: 'No. Platter-level work needs a clean room; we refer those cases and never open a drive in the shop.' },
        { q: 'Where is my data stored?', a: 'On a drive you provide, or one we supply at cost. Recovered data is deleted from our bench drive after handover.' }
      ]
    }
  ];

  /* ---------------- reviews ---------------- */
  window.REVIEWS = [
    { name: 'Nusrat Jahan', device: 'iPhone 12', service: 'Screen replacement', rating: 5, text: 'Dropped it on the road, glass everywhere. They showed me the panel grade before fitting and the touch felt exactly like before. Picked up from Dhanmondi the same evening.', date: '2026-11-18' },
    { name: 'Tanvir Ahmed', device: 'Galaxy A54', service: 'Charging port', rating: 5, text: 'I was sure it was a dead port. Turned out to be lint and a tired cable. They cleaned it and charged me the diagnosis only — that honesty is why I went back for my laptop.', date: '2026-11-09' },
    { name: 'Sadia Rahman', device: 'MacBook Air M1', service: 'Battery replacement', rating: 4, text: 'Battery took two days because the part had to come from IT land, but the WhatsApp updates were clear. Health is 100% and the trackpad sits flat again.', date: '2026-10-27' },
    { name: 'Rifat Hossain', device: 'Redmi Note 12', service: 'Water damage', rating: 5, text: 'Dropped it in the sink and powered it on like an idiot. They cleaned the board, told me data was not guaranteed, and it booted two days later. Photos intact.', date: '2026-10-12' },
    { name: 'Farhana Akter', device: 'iPad Air 5', service: 'Tablet glass', rating: 4, text: 'Ghost touches made it unusable for my daughter’s classes. The new digitiser works with the pencil. Slightly pricey but they showed the old cracked part.', date: '2026-09-30' },
    { name: 'Imran Kabir', device: 'Dell Inspiron 15', service: 'Keyboard', rating: 5, text: 'Tea spill killed half the keyboard. Full top case was quoted, then they found a cheaper module and called before ordering. Clean bench, no drama.', date: '2026-09-14' }
  ];

  /* ---------------- landing FAQ ---------------- */
  window.FAQS = [
    { q: 'Is the price on the site the final price?', a: 'No. Every number on this site is an indicative range for the most common part grade. The confirmed price comes after diagnosis and you approve it on WhatsApp before any work starts.' },
    { q: 'What if you cannot fix it?', a: 'You pay only the diagnosis fee and the device is returned as it came in, with the measurements written on the job card. No fix, no repair fee.' },
    { q: 'Do you use genuine parts?', a: 'We quote original-equivalent and budget grades and label them clearly. We do not claim OEM parts unless the invoice says so, and both grades carry the same warranty period.' },
    { q: 'Can you guarantee my data?', a: 'No. Any repair that opens a device carries a small risk. Back up first where possible, and read the data & backup tab in the policy page before booking.' },
    { q: 'How does free pickup work?', a: 'Book a slot inside our pickup areas and a rider collects the device. Outside those areas a delivery charge applies, shown before you submit the booking.' },
    { q: 'When do I pay?', a: 'Nothing is charged on this website. You pay at the shop or on delivery after the repair is approved and completed. The diagnosis fee is adjusted against the repair.' },
    { q: 'Is the tracker live?', a: 'Not yet — this theme stores ticket stages in your browser so you can see how the tracker works. Real updates come from the shop on WhatsApp.' }
  ];

  window.ASSETS = {
    heroPhone: U + '1746005718004-1f992c399428' + Q,
    bench: U + '1746005847013-13291f371f0f' + Q,
    workshop: U + '1742989667140-c69adadf556b' + Q,
    board: U + '1651340550839-3b295d930048' + Q,
    laptopBench: U + '1788025487883-c59e1f8edcaa' + Q,
    technician: 'https://i.pravatar.cc/160?img=12'
  };
})();
