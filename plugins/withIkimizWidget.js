const {
  AndroidConfig,
  withAndroidManifest,
  withDangerousMod,
  withMainActivity,
  withMainApplication,
  withStringsXml,
} = require('@expo/config-plugins');
const fs = require('fs');
const path = require('path');

const PACKAGE_NAME = 'com.ikimiz.app';
const WIDGET_4X2_CLASS = '.widget.IkimizWidget4x2Provider';
const WIDGET_MOOD_CLASS = '.widget.IkimizWidgetMoodProvider';
const WIDGET_2X2_CLASS = '.widget.IkimizWidget2x2Provider';
const WIDGET_CANVAS_CLASS = '.widget.IkimizWidgetCanvasProvider';
const ACTION_REFRESH_NOW = 'com.ikimiz.app.widget.ACTION_REFRESH_NOW';

const DRAWABLES = {
  'ikimiz_widget_card_bg.xml': `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle">
  <solid android:color="#FAF7F0" />
  <corners android:radius="20dp" />
  <stroke android:width="1dp" android:color="#26182538" />
</shape>
`,
  'ikimiz_widget_panel_bg.xml': `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle">
  <solid android:color="#F4EFE3" />
  <corners android:radius="14dp" />
  <stroke android:width="1dp" android:color="#22182538" />
</shape>
`,
  'ikimiz_widget_honey_pill.xml': `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle">
  <solid android:color="#F4E9C8" />
  <corners android:radius="10dp" />
  <stroke android:width="1dp" android:color="#38C9932E" />
</shape>
`,
  'ikimiz_widget_raised_pill.xml': `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle">
  <solid android:color="#EFEADF" />
  <corners android:radius="10dp" />
  <stroke android:width="1dp" android:color="#22182538" />
</shape>
`,
  'ikimiz_widget_btn_primary.xml': `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle">
  <solid android:color="#2B548A" />
  <corners android:radius="12dp" />
</shape>
`,
  'ikimiz_widget_btn_secondary.xml': `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle">
  <solid android:color="#EFEADF" />
  <corners android:radius="12dp" />
  <stroke android:width="1dp" android:color="#28182538" />
</shape>
`,
  'ikimiz_widget_btn_heart.xml': `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle">
  <solid android:color="#F4E9C8" />
  <corners android:radius="10dp" />
  <stroke android:width="1dp" android:color="#55C9932E" />
</shape>
`,
  'ikimiz_widget_dot_navy.xml': `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="oval">
  <solid android:color="#2B548A" />
</shape>
`,
};

const LAYOUTS = {
  'widget_ikimiz_4x2.xml': `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
  android:id="@+id/w4_root"
  android:layout_width="match_parent"
  android:layout_height="match_parent"
  android:background="@drawable/ikimiz_widget_card_bg"
  android:orientation="vertical"
  android:padding="10dp">

  <LinearLayout
    android:id="@+id/w4_top_bar"
    android:layout_width="match_parent"
    android:layout_height="wrap_content"
    android:gravity="center_vertical"
    android:orientation="horizontal">

    <ImageView
      android:layout_width="8dp"
      android:layout_height="8dp"
      android:contentDescription="@null"
      android:src="@drawable/ikimiz_widget_dot_navy" />

    <TextView
      android:id="@+id/w4_distance"
      android:layout_width="0dp"
      android:layout_height="wrap_content"
      android:layout_marginStart="6dp"
      android:layout_weight="1"
      android:ellipsize="end"
      android:fontFamily="sans-serif-medium"
      android:maxLines="1"
      android:text="İkimiz · Bağlı"
      android:textColor="#182538"
      android:textSize="12sp"
      android:textStyle="bold" />

    <TextView
      android:id="@+id/w4_badge"
      android:layout_width="wrap_content"
      android:layout_height="wrap_content"
      android:background="@drawable/ikimiz_widget_honey_pill"
      android:fontFamily="sans-serif-medium"
      android:maxLines="1"
      android:paddingStart="8dp"
      android:paddingTop="2dp"
      android:paddingEnd="8dp"
      android:paddingBottom="2dp"
      android:text="1. gün"
      android:textColor="#7A5714"
      android:textSize="10.5sp" />

    <TextView
      android:id="@+id/w4_btn_refresh"
      android:layout_width="26dp"
      android:layout_height="22dp"
      android:layout_marginStart="5dp"
      android:background="@drawable/ikimiz_widget_raised_pill"
      android:gravity="center"
      android:text="↻"
      android:textColor="#2B548A"
      android:textSize="13sp"
      android:textStyle="bold" />
  </LinearLayout>

  <LinearLayout
    android:id="@+id/w4_upper_row"
    android:layout_width="match_parent"
    android:layout_height="104dp"
    android:layout_marginTop="7dp"
    android:orientation="horizontal">

    <LinearLayout
      android:id="@+id/w4_partner_panel"
      android:layout_width="0dp"
      android:layout_height="match_parent"
      android:layout_weight="1.08"
      android:background="@drawable/ikimiz_widget_panel_bg"
      android:orientation="vertical"
      android:padding="7dp">

      <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="0dp"
        android:layout_weight="1"
        android:gravity="center_vertical"
        android:orientation="horizontal">

        <ImageView
          android:id="@+id/w4_avatar_img"
          android:layout_width="54dp"
          android:layout_height="48dp"
          android:contentDescription="@null"
          android:scaleType="fitCenter" />

        <LinearLayout
          android:layout_width="0dp"
          android:layout_height="wrap_content"
          android:layout_marginStart="6dp"
          android:layout_weight="1"
          android:orientation="vertical">

          <TextView
            android:id="@+id/w4_partner_name"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:ellipsize="end"
            android:fontFamily="sans-serif-medium"
            android:maxLines="1"
            android:text="Sevgilim"
            android:textColor="#182538"
            android:textSize="12.5sp"
            android:textStyle="bold" />

          <TextView
            android:id="@+id/w4_activity"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="2dp"
            android:ellipsize="end"
            android:fontFamily="sans-serif"
            android:maxLines="2"
            android:text="Seni düşünüyor"
            android:textColor="#47586E"
            android:textSize="10sp" />
        </LinearLayout>
      </LinearLayout>

      <TextView
        android:id="@+id/w4_btn_heart"
        android:layout_width="match_parent"
        android:layout_height="29dp"
        android:layout_marginTop="4dp"
        android:background="@drawable/ikimiz_widget_btn_heart"
        android:ellipsize="end"
        android:fontFamily="sans-serif-medium"
        android:gravity="center"
        android:maxLines="1"
        android:text="♡ Günlük kalp · 0/2"
        android:textColor="#7A5714"
        android:textSize="10.5sp"
        android:textStyle="bold" />
    </LinearLayout>

    <LinearLayout
      android:id="@+id/w4_canvas_panel"
      android:layout_width="0dp"
      android:layout_height="match_parent"
      android:layout_marginStart="6dp"
      android:layout_weight="0.92"
      android:background="@drawable/ikimiz_widget_panel_bg"
      android:orientation="vertical"
      android:padding="5dp">

      <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:gravity="center_vertical"
        android:orientation="horizontal">

        <TextView
          android:layout_width="0dp"
          android:layout_height="wrap_content"
          android:layout_weight="1"
          android:ellipsize="end"
          android:fontFamily="sans-serif-medium"
          android:maxLines="1"
          android:text="Tuval"
          android:textColor="#182538"
          android:textSize="10.5sp"
          android:textStyle="bold" />

        <TextView
          android:id="@+id/w4_canvas_author"
          android:layout_width="wrap_content"
          android:layout_height="wrap_content"
          android:ellipsize="end"
          android:fontFamily="sans-serif"
          android:maxLines="1"
          android:text="Ortak not"
          android:textColor="#7A5714"
          android:textSize="9sp" />
      </LinearLayout>

      <ImageView
        android:id="@+id/w4_canvas_preview"
        android:layout_width="match_parent"
        android:layout_height="0dp"
        android:layout_marginTop="3dp"
        android:layout_weight="1"
        android:contentDescription="@null"
        android:scaleType="fitCenter" />
    </LinearLayout>
  </LinearLayout>

  <FrameLayout
    android:id="@+id/w4_map_panel"
    android:layout_width="match_parent"
    android:layout_height="0dp"
    android:layout_marginTop="6dp"
    android:layout_weight="1"
    android:background="@drawable/ikimiz_widget_panel_bg"
    android:padding="2dp">

    <ImageView
      android:id="@+id/w4_map_preview"
      android:layout_width="match_parent"
      android:layout_height="match_parent"
      android:contentDescription="@null"
      android:scaleType="fitXY" />
  </FrameLayout>

  <LinearLayout
    android:layout_width="match_parent"
    android:layout_height="wrap_content"
    android:layout_marginTop="6dp"
    android:orientation="horizontal">

    <TextView
      android:id="@+id/w4_btn_nudge"
      android:layout_width="0dp"
      android:layout_height="32dp"
      android:layout_weight="1"
      android:background="@drawable/ikimiz_widget_btn_primary"
      android:fontFamily="sans-serif-medium"
      android:gravity="center"
      android:maxLines="1"
      android:text="Tek tıkla dürt"
      android:textColor="#FAF7F0"
      android:textSize="11.5sp" />

    <TextView
      android:id="@+id/w4_btn_map"
      android:layout_width="0dp"
      android:layout_height="32dp"
      android:layout_marginStart="7dp"
      android:layout_weight="1"
      android:background="@drawable/ikimiz_widget_btn_secondary"
      android:fontFamily="sans-serif-medium"
      android:gravity="center"
      android:maxLines="1"
      android:text="Haritayı aç"
      android:textColor="#182538"
      android:textSize="11.5sp" />
  </LinearLayout>
</LinearLayout>
`,
  'widget_ikimiz_mood.xml': `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
  android:id="@+id/wm_root"
  android:layout_width="match_parent"
  android:layout_height="match_parent"
  android:background="@drawable/ikimiz_widget_card_bg"
  android:gravity="center"
  android:orientation="vertical"
  android:padding="5dp">

  <LinearLayout
    android:layout_width="match_parent"
    android:layout_height="wrap_content"
    android:gravity="end"
    android:orientation="horizontal">

    <ImageView
      android:layout_width="6dp"
      android:layout_height="6dp"
      android:contentDescription="@null"
      android:src="@drawable/ikimiz_widget_dot_navy" />
  </LinearLayout>

  <ImageView
    android:id="@+id/wm_emoji_img"
    android:layout_width="match_parent"
    android:layout_height="0dp"
    android:layout_weight="1"
    android:contentDescription="@null"
    android:scaleType="fitCenter" />

  <TextView
    android:id="@+id/wm_partner_name"
    android:layout_width="match_parent"
    android:layout_height="wrap_content"
    android:ellipsize="end"
    android:fontFamily="sans-serif-medium"
    android:gravity="center"
    android:maxLines="1"
    android:text="Sevgilim"
    android:textColor="#182538"
    android:textSize="9.5sp"
    android:textStyle="bold" />
</LinearLayout>
`,
  'widget_ikimiz_2x2.xml': `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
  android:id="@+id/w2_root"
  android:layout_width="match_parent"
  android:layout_height="match_parent"
  android:background="@drawable/ikimiz_widget_card_bg"
  android:orientation="vertical"
  android:padding="11dp">

  <LinearLayout
    android:id="@+id/w2_top_bar"
    android:layout_width="match_parent"
    android:layout_height="wrap_content"
    android:gravity="center_vertical"
    android:orientation="horizontal">

    <ImageView
      android:layout_width="7dp"
      android:layout_height="7dp"
      android:contentDescription="@null"
      android:src="@drawable/ikimiz_widget_dot_navy" />

    <TextView
      android:id="@+id/w2_distance"
      android:layout_width="0dp"
      android:layout_height="wrap_content"
      android:layout_marginStart="5dp"
      android:layout_weight="1"
      android:ellipsize="end"
      android:fontFamily="monospace"
      android:maxLines="1"
      android:text="Yakın"
      android:textColor="#182538"
      android:textSize="10.5sp"
      android:textStyle="bold" />

    <TextView
      android:id="@+id/w2_badge"
      android:layout_width="wrap_content"
      android:layout_height="wrap_content"
      android:background="@drawable/ikimiz_widget_honey_pill"
      android:fontFamily="sans-serif-medium"
      android:maxLines="1"
      android:paddingStart="6dp"
      android:paddingTop="1dp"
      android:paddingEnd="6dp"
      android:paddingBottom="1dp"
      android:text="1. gün"
      android:textColor="#7A5714"
      android:textSize="9.5sp" />
  </LinearLayout>

  <LinearLayout
    android:layout_width="match_parent"
    android:layout_height="0dp"
    android:layout_marginTop="6dp"
    android:layout_weight="1"
    android:background="@drawable/ikimiz_widget_panel_bg"
    android:gravity="center_vertical"
    android:orientation="horizontal"
    android:padding="7dp">

    <ImageView
      android:id="@+id/w2_emoji_img"
      android:layout_width="42dp"
      android:layout_height="42dp"
      android:contentDescription="@null"
      android:scaleType="fitCenter" />

    <LinearLayout
      android:layout_width="0dp"
      android:layout_height="wrap_content"
      android:layout_marginStart="7dp"
      android:layout_weight="1"
      android:orientation="vertical">

      <TextView
        android:id="@+id/w2_partner_name"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:ellipsize="end"
        android:fontFamily="sans-serif-medium"
        android:maxLines="1"
        android:text="Sevgilim"
        android:textColor="#182538"
        android:textSize="12.5sp"
        android:textStyle="bold" />

      <TextView
        android:id="@+id/w2_activity"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:ellipsize="end"
        android:fontFamily="sans-serif"
        android:maxLines="2"
        android:text="Seni düşünüyor"
        android:textColor="#47586E"
        android:textSize="10sp" />
    </LinearLayout>
  </LinearLayout>

  <TextView
    android:id="@+id/w2_btn_heart"
    android:layout_width="match_parent"
    android:layout_height="26dp"
    android:layout_marginTop="5dp"
    android:background="@drawable/ikimiz_widget_btn_heart"
    android:fontFamily="sans-serif-medium"
    android:gravity="center"
    android:maxLines="1"
    android:text="♡ Kalp · 0/2"
    android:textColor="#7A5714"
    android:textSize="10.5sp"
    android:textStyle="bold" />

  <TextView
    android:id="@+id/w2_btn_nudge"
    android:layout_width="match_parent"
    android:layout_height="28dp"
    android:layout_marginTop="5dp"
    android:background="@drawable/ikimiz_widget_btn_primary"
    android:fontFamily="sans-serif-medium"
    android:gravity="center"
    android:maxLines="1"
    android:text="Tek tıkla dürt"
    android:textColor="#FAF7F0"
    android:textSize="11sp" />
</LinearLayout>
`,
  'widget_ikimiz_canvas.xml': `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
  android:id="@+id/wc_root"
  android:layout_width="match_parent"
  android:layout_height="match_parent"
  android:background="@drawable/ikimiz_widget_card_bg"
  android:orientation="vertical"
  android:padding="10dp">

  <LinearLayout
    android:layout_width="match_parent"
    android:layout_height="wrap_content"
    android:gravity="center_vertical"
    android:orientation="horizontal">

    <ImageView
      android:layout_width="7dp"
      android:layout_height="7dp"
      android:contentDescription="@null"
      android:src="@drawable/ikimiz_widget_dot_navy" />

    <TextView
      android:layout_width="0dp"
      android:layout_height="wrap_content"
      android:layout_marginStart="5dp"
      android:layout_weight="1"
      android:ellipsize="end"
      android:fontFamily="sans-serif-medium"
      android:maxLines="1"
      android:text="Ortak not"
      android:textColor="#182538"
      android:textSize="11.5sp"
      android:textStyle="bold" />

    <TextView
      android:id="@+id/wc_author"
      android:layout_width="wrap_content"
      android:layout_height="wrap_content"
      android:background="@drawable/ikimiz_widget_honey_pill"
      android:ellipsize="end"
      android:fontFamily="sans-serif-medium"
      android:maxLines="1"
      android:paddingStart="6dp"
      android:paddingTop="1dp"
      android:paddingEnd="6dp"
      android:paddingBottom="1dp"
      android:text="Tuval"
      android:textColor="#7A5714"
      android:textSize="9.5sp" />
  </LinearLayout>

  <ImageView
    android:id="@+id/wc_canvas_img"
    android:layout_width="match_parent"
    android:layout_height="0dp"
    android:layout_marginTop="6dp"
    android:layout_weight="1"
    android:background="@drawable/ikimiz_widget_panel_bg"
    android:contentDescription="@null"
    android:padding="3dp"
    android:scaleType="fitCenter" />

  <LinearLayout
    android:layout_width="match_parent"
    android:layout_height="wrap_content"
    android:layout_marginTop="6dp"
    android:orientation="horizontal">

    <TextView
      android:id="@+id/wc_btn_draw"
      android:layout_width="0dp"
      android:layout_height="28dp"
      android:layout_weight="1"
      android:background="@drawable/ikimiz_widget_btn_primary"
      android:fontFamily="sans-serif-medium"
      android:gravity="center"
      android:maxLines="1"
      android:text="Çiz"
      android:textColor="#FAF7F0"
      android:textSize="10.5sp" />

    <TextView
      android:id="@+id/wc_btn_nudge"
      android:layout_width="0dp"
      android:layout_height="28dp"
      android:layout_marginStart="6dp"
      android:layout_weight="1"
      android:background="@drawable/ikimiz_widget_btn_secondary"
      android:fontFamily="sans-serif-medium"
      android:gravity="center"
      android:maxLines="1"
      android:text="Dürt"
      android:textColor="#182538"
      android:textSize="10.5sp" />
  </LinearLayout>
</LinearLayout>
`,
};

const WIDGET_INFOS = {
  'ikimiz_widget_4x2_info.xml': `<?xml version="1.0" encoding="utf-8"?>
<appwidget-provider xmlns:android="http://schemas.android.com/apk/res/android"
  android:description="@string/ikimiz_widget_4x2_desc"
  android:initialLayout="@layout/widget_ikimiz_4x2"
  android:minHeight="230dp"
  android:minResizeHeight="180dp"
  android:minResizeWidth="220dp"
  android:minWidth="250dp"
  android:previewImage="@drawable/ikimiz_widget_preview_4x2"
  android:resizeMode="horizontal|vertical"
  android:updatePeriodMillis="1800000"
  android:widgetCategory="home_screen" />
`,
  'ikimiz_widget_mood_info.xml': `<?xml version="1.0" encoding="utf-8"?>
<appwidget-provider xmlns:android="http://schemas.android.com/apk/res/android"
  android:description="@string/ikimiz_widget_mood_desc"
  android:initialLayout="@layout/widget_ikimiz_mood"
  android:minHeight="56dp"
  android:minResizeHeight="56dp"
  android:minResizeWidth="56dp"
  android:minWidth="56dp"
  android:previewImage="@drawable/ikimiz_widget_preview_mood"
  android:resizeMode="horizontal|vertical"
  android:updatePeriodMillis="1800000"
  android:widgetCategory="home_screen" />
`,
  'ikimiz_widget_2x2_info.xml': `<?xml version="1.0" encoding="utf-8"?>
<appwidget-provider xmlns:android="http://schemas.android.com/apk/res/android"
  android:description="@string/ikimiz_widget_2x2_desc"
  android:initialLayout="@layout/widget_ikimiz_2x2"
  android:minHeight="110dp"
  android:minResizeHeight="110dp"
  android:minResizeWidth="110dp"
  android:minWidth="110dp"
  android:previewImage="@drawable/ikimiz_widget_preview_2x2"
  android:resizeMode="horizontal|vertical"
  android:updatePeriodMillis="1800000"
  android:widgetCategory="home_screen" />
`,
  'ikimiz_widget_canvas_info.xml': `<?xml version="1.0" encoding="utf-8"?>
<appwidget-provider xmlns:android="http://schemas.android.com/apk/res/android"
  android:description="@string/ikimiz_widget_canvas_desc"
  android:initialLayout="@layout/widget_ikimiz_canvas"
  android:minHeight="110dp"
  android:minResizeHeight="110dp"
  android:minResizeWidth="110dp"
  android:minWidth="110dp"
  android:previewImage="@drawable/ikimiz_widget_preview_canvas"
  android:resizeMode="horizontal|vertical"
  android:updatePeriodMillis="1800000"
  android:widgetCategory="home_screen" />
`,
};

const WIDGET_INFOS_V31 = {
  'ikimiz_widget_4x2_info.xml': `<?xml version="1.0" encoding="utf-8"?>
<appwidget-provider xmlns:android="http://schemas.android.com/apk/res/android"
  android:description="@string/ikimiz_widget_4x2_desc"
  android:initialLayout="@layout/widget_ikimiz_4x2"
  android:minHeight="230dp"
  android:minResizeHeight="180dp"
  android:minResizeWidth="220dp"
  android:minWidth="250dp"
  android:previewImage="@drawable/ikimiz_widget_preview_4x2"
  android:previewLayout="@layout/widget_ikimiz_4x2"
  android:resizeMode="horizontal|vertical"
  android:targetCellHeight="4"
  android:targetCellWidth="4"
  android:updatePeriodMillis="1800000"
  android:widgetCategory="home_screen" />
`,
  'ikimiz_widget_mood_info.xml': `<?xml version="1.0" encoding="utf-8"?>
<appwidget-provider xmlns:android="http://schemas.android.com/apk/res/android"
  android:description="@string/ikimiz_widget_mood_desc"
  android:initialLayout="@layout/widget_ikimiz_mood"
  android:minHeight="56dp"
  android:minResizeHeight="56dp"
  android:minResizeWidth="56dp"
  android:minWidth="56dp"
  android:previewImage="@drawable/ikimiz_widget_preview_mood"
  android:previewLayout="@layout/widget_ikimiz_mood"
  android:resizeMode="horizontal|vertical"
  android:targetCellHeight="1"
  android:targetCellWidth="1"
  android:updatePeriodMillis="1800000"
  android:widgetCategory="home_screen" />
`,
  'ikimiz_widget_2x2_info.xml': `<?xml version="1.0" encoding="utf-8"?>
<appwidget-provider xmlns:android="http://schemas.android.com/apk/res/android"
  android:description="@string/ikimiz_widget_2x2_desc"
  android:initialLayout="@layout/widget_ikimiz_2x2"
  android:minHeight="110dp"
  android:minResizeHeight="110dp"
  android:minResizeWidth="110dp"
  android:minWidth="110dp"
  android:previewImage="@drawable/ikimiz_widget_preview_2x2"
  android:previewLayout="@layout/widget_ikimiz_2x2"
  android:resizeMode="horizontal|vertical"
  android:targetCellHeight="2"
  android:targetCellWidth="2"
  android:updatePeriodMillis="1800000"
  android:widgetCategory="home_screen" />
`,
  'ikimiz_widget_canvas_info.xml': `<?xml version="1.0" encoding="utf-8"?>
<appwidget-provider xmlns:android="http://schemas.android.com/apk/res/android"
  android:description="@string/ikimiz_widget_canvas_desc"
  android:initialLayout="@layout/widget_ikimiz_canvas"
  android:minHeight="110dp"
  android:minResizeHeight="110dp"
  android:minResizeWidth="110dp"
  android:minWidth="110dp"
  android:previewImage="@drawable/ikimiz_widget_preview_canvas"
  android:previewLayout="@layout/widget_ikimiz_canvas"
  android:resizeMode="horizontal|vertical"
  android:targetCellHeight="2"
  android:targetCellWidth="2"
  android:updatePeriodMillis="1800000"
  android:widgetCategory="home_screen" />
`,
};

const KOTLIN_FILES = {
  'IkimizWidgetArtwork.kt': `package ${PACKAGE_NAME}.widget

import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.DashPathEffect
import android.graphics.LinearGradient
import android.graphics.Paint
import android.graphics.Path
import android.graphics.RadialGradient
import android.graphics.RectF
import android.graphics.Shader
import org.json.JSONArray
import kotlin.math.cos
import kotlin.math.max
import kotlin.math.min
import kotlin.math.sin

object IkimizWidgetArtwork {
  data class AvatarSpec(
    val gender: String = "female",
    val hairStyle: String = "curly",
    val hairColor: String = "#2C221E",
    val shirtColor: String = "#1E3A5F",
    val glasses: String = "none"
  )

  private fun parseColorSafe(raw: String?, fallback: Int): Int {
    if (raw.isNullOrBlank()) return fallback
    return try {
      Color.parseColor(raw.trim())
    } catch (_: Throwable) {
      fallback
    }
  }

  private fun tintColor(color: Int, delta: Int): Int {
    val r = (Color.red(color) + delta).coerceIn(0, 255)
    val g = (Color.green(color) + delta).coerceIn(0, 255)
    val b = (Color.blue(color) + delta).coerceIn(0, 255)
    return Color.argb(Color.alpha(color), r, g, b)
  }

  private fun fillPaint(color: Int) = Paint(Paint.ANTI_ALIAS_FLAG).apply {
    style = Paint.Style.FILL
    this.color = color
  }

  private fun strokePaint(color: Int, width: Float) = Paint(Paint.ANTI_ALIAS_FLAG).apply {
    style = Paint.Style.STROKE
    strokeWidth = width
    strokeCap = Paint.Cap.ROUND
    strokeJoin = Paint.Join.ROUND
    this.color = color
  }

  private fun drawHairCurlRing(
    canvas: Canvas,
    cx: Float,
    cy: Float,
    rx: Float,
    ry: Float,
    hairColor: Int,
    outlineColor: Int,
    isFemale: Boolean
  ) {
    val hairFill = fillPaint(hairColor)
    val outline = strokePaint(outlineColor, 1.3f)
    val darkCurl = strokePaint(tintColor(hairColor, -26), 1.6f)

    if (isFemale) {
      val lobes = listOf(
        Triple(cx - rx * 0.85f, cy - ry * 0.25f, rx * 0.56f),
        Triple(cx - rx * 0.55f, cy - ry * 0.78f, rx * 0.55f),
        Triple(cx, cy - ry * 0.96f, rx * 0.58f),
        Triple(cx + rx * 0.55f, cy - ry * 0.78f, rx * 0.55f),
        Triple(cx + rx * 0.85f, cy - ry * 0.25f, rx * 0.56f),
        Triple(cx - rx * 0.96f, cy + ry * 0.22f, rx * 0.44f),
        Triple(cx + rx * 0.96f, cy + ry * 0.22f, rx * 0.44f),
        Triple(cx - rx * 0.92f, cy + ry * 0.72f, rx * 0.42f),
        Triple(cx + rx * 0.92f, cy + ry * 0.72f, rx * 0.42f),
        Triple(cx - rx * 0.84f, cy + ry * 1.15f, rx * 0.36f),
        Triple(cx + rx * 0.84f, cy + ry * 1.15f, rx * 0.36f)
      )
      for ((lx, ly, r) in lobes) {
        canvas.drawCircle(lx, ly, r, hairFill)
        canvas.drawCircle(lx, ly, r, outline)
      }
      canvas.drawArc(
        RectF(cx - rx * 0.85f, cy - ry * 0.85f, cx - rx * 0.1f, cy - ry * 0.15f),
        190f, 150f, false, darkCurl
      )
      canvas.drawArc(
        RectF(cx + rx * 0.1f, cy - ry * 0.85f, cx + rx * 0.85f, cy - ry * 0.15f),
        200f, 150f, false, darkCurl
      )
    } else {
      val crown = listOf(
        Triple(cx - rx * 0.82f, cy - ry * 0.34f, rx * 0.42f),
        Triple(cx - rx * 0.52f, cy - ry * 0.78f, rx * 0.48f),
        Triple(cx - rx * 0.08f, cy - ry * 0.96f, rx * 0.52f),
        Triple(cx + rx * 0.38f, cy - ry * 0.84f, rx * 0.48f),
        Triple(cx + rx * 0.78f, cy - ry * 0.42f, rx * 0.42f)
      )
      for ((lx, ly, r) in crown) {
        canvas.drawCircle(lx, ly, r, hairFill)
        canvas.drawCircle(lx, ly, r, outline)
      }
      canvas.drawArc(
        RectF(cx - rx * 0.6f, cy - ry * 0.92f, cx - rx * 0.05f, cy - ry * 0.4f),
        195f, 170f, false, darkCurl
      )
      canvas.drawArc(
        RectF(cx + rx * 0.05f, cy - ry * 0.88f, cx + rx * 0.62f, cy - ry * 0.35f),
        185f, 175f, false, darkCurl
      )
    }
  }

  private fun drawPerson(
    canvas: Canvas,
    cx: Float,
    cy: Float,
    radius: Float,
    spec: AvatarSpec
  ) {
    val outlineColor = Color.parseColor("#182538")
    val skinColor = Color.parseColor("#F6D8BE")
    val shirtColor = parseColorSafe(spec.shirtColor, Color.parseColor("#1E3A5F"))
    val hairColor = parseColorSafe(spec.hairColor, Color.parseColor("#2C221E"))
    val isFemale = spec.gender == "female"

    canvas.drawCircle(cx, cy, radius, fillPaint(Color.parseColor("#FAF6EC")))

    val headCx = cx
    val headCy = cy - radius * 0.08f
    val headR = radius * 0.42f

    canvas.save()
    val clipPath = Path().apply { addCircle(cx, cy, radius - 1.5f, Path.Direction.CW) }
    canvas.clipPath(clipPath)

    if (isFemale) {
      if (spec.hairStyle == "curly") {
        drawHairCurlRing(canvas, headCx, headCy, headR * 0.95f, headR * 0.95f, hairColor, outlineColor, true)
      } else if (spec.hairStyle == "bun") {
        canvas.drawCircle(headCx, headCy - headR * 1.12f, headR * 0.46f, fillPaint(hairColor))
        canvas.drawCircle(headCx, headCy - headR * 1.12f, headR * 0.46f, strokePaint(outlineColor, 1.3f))
      } else {
        val backRect = RectF(
          headCx - headR * 1.08f, headCy - headR * 0.82f,
          headCx + headR * 1.08f, cy + radius * 0.86f
        )
        canvas.drawRoundRect(backRect, headR * 0.65f, headR * 0.65f, fillPaint(hairColor))
        canvas.drawRoundRect(backRect, headR * 0.65f, headR * 0.65f, strokePaint(outlineColor, 1.3f))
      }
    } else if (spec.hairStyle == "curly") {
      drawHairCurlRing(canvas, headCx, headCy, headR * 0.96f, headR * 0.96f, hairColor, outlineColor, false)
    }

    val shoulderRect = RectF(
      cx - radius * 0.68f, cy + radius * 0.34f,
      cx + radius * 0.68f, cy + radius * 1.06f
    )
    canvas.drawRoundRect(shoulderRect, radius * 0.42f, radius * 0.42f, fillPaint(shirtColor))
    canvas.drawRoundRect(shoulderRect, radius * 0.42f, radius * 0.42f, strokePaint(outlineColor, 1.4f))

    canvas.drawRect(
      cx - headR * 0.28f, headCy + headR * 0.68f,
      cx + headR * 0.28f, cy + radius * 0.45f,
      fillPaint(skinColor)
    )
    canvas.drawOval(
      RectF(headCx - headR * 0.9f, headCy - headR, headCx + headR * 0.9f, headCy + headR * 0.96f),
      fillPaint(skinColor)
    )
    canvas.drawOval(
      RectF(headCx - headR * 0.9f, headCy - headR, headCx + headR * 0.9f, headCy + headR * 0.96f),
      strokePaint(outlineColor, 1.4f)
    )

    val blushPaint = fillPaint(Color.argb(95, 232, 154, 145))
    canvas.drawCircle(headCx - headR * 0.45f, headCy + headR * 0.26f, headR * 0.16f, blushPaint)
    canvas.drawCircle(headCx + headR * 0.45f, headCy + headR * 0.26f, headR * 0.16f, blushPaint)

    val eyePaint = strokePaint(outlineColor, 1.9f)
    canvas.drawArc(
      RectF(headCx - headR * 0.48f, headCy - headR * 0.08f, headCx - headR * 0.12f, headCy + headR * 0.16f),
      195f, 150f, false, eyePaint
    )
    canvas.drawArc(
      RectF(headCx + headR * 0.12f, headCy - headR * 0.08f, headCx + headR * 0.48f, headCy + headR * 0.16f),
      195f, 150f, false, eyePaint
    )
    canvas.drawArc(
      RectF(headCx - headR * 0.24f, headCy + headR * 0.36f, headCx + headR * 0.24f, headCy + headR * 0.62f),
      15f, 150f, false, strokePaint(Color.parseColor("#8A4E3F"), 1.6f)
    )

    if (spec.hairStyle == "curly") {
      val fringeCurls = listOf(
        Triple(headCx - headR * 0.56f, headCy - headR * 0.64f, headR * 0.33f),
        Triple(headCx - headR * 0.2f, headCy - headR * 0.78f, headR * 0.36f),
        Triple(headCx + headR * 0.2f, headCy - headR * 0.78f, headR * 0.36f),
        Triple(headCx + headR * 0.56f, headCy - headR * 0.64f, headR * 0.33f)
      )
      for ((fx, fy, fr) in fringeCurls) {
        canvas.drawCircle(fx, fy, fr, fillPaint(hairColor))
      }
      canvas.drawArc(
        RectF(headCx - headR * 0.92f, headCy - headR * 1.12f, headCx + headR * 0.92f, headCy - headR * 0.16f),
        190f, 160f, false, strokePaint(outlineColor, 1.2f)
      )
    } else {
      val frontPath = Path().apply {
        addArc(
          RectF(headCx - headR * 0.94f, headCy - headR * 1.08f, headCx + headR * 0.94f, headCy - headR * 0.15f),
          180f, 180f
        )
        close()
      }
      canvas.drawPath(frontPath, fillPaint(hairColor))
      canvas.drawPath(frontPath, strokePaint(outlineColor, 1.2f))
    }

    if (spec.glasses == "round" || spec.glasses == "square") {
      val framePaint = strokePaint(Color.parseColor("#243247"), 1.6f)
      if (spec.glasses == "round") {
        canvas.drawCircle(headCx - headR * 0.32f, headCy + headR * 0.04f, headR * 0.26f, framePaint)
        canvas.drawCircle(headCx + headR * 0.32f, headCy + headR * 0.04f, headR * 0.26f, framePaint)
      } else {
        canvas.drawRoundRect(
          RectF(headCx - headR * 0.56f, headCy - headR * 0.16f, headCx - headR * 0.08f, headCy + headR * 0.22f),
          3f, 3f, framePaint
        )
        canvas.drawRoundRect(
          RectF(headCx + headR * 0.08f, headCy - headR * 0.16f, headCx + headR * 0.56f, headCy + headR * 0.22f),
          3f, 3f, framePaint
        )
      }
      canvas.drawLine(headCx - headR * 0.08f, headCy + headR * 0.02f, headCx + headR * 0.08f, headCy + headR * 0.02f, framePaint)
    }

    canvas.restore()
    canvas.drawCircle(cx, cy, radius - 1f, strokePaint(Color.parseColor("#DED6C5"), 1.6f))
  }

  private fun drawHeartShape(canvas: Canvas, cx: Float, cy: Float, size: Float, color: Int, filled: Boolean) {
    val path = Path().apply {
      moveTo(cx, cy + size * 0.45f)
      cubicTo(cx - size * 0.95f, cy - size * 0.15f, cx - size * 0.65f, cy - size * 0.9f, cx, cy - size * 0.32f)
      cubicTo(cx + size * 0.65f, cy - size * 0.9f, cx + size * 0.95f, cy - size * 0.15f, cx, cy + size * 0.45f)
      close()
    }
    canvas.drawPath(
      path,
      if (filled) fillPaint(color) else strokePaint(color, (size * 0.18f).coerceAtLeast(2.2f))
    )
  }

  fun drawMoodEmoji3D(emojiId: String, sizePx: Int = 160): Bitmap {
    val bmp = Bitmap.createBitmap(sizePx, sizePx, Bitmap.Config.ARGB_8888)
    val canvas = Canvas(bmp)
    val s = sizePx / 100f

    fun sx(v: Float) = v * s
    fun sy(v: Float) = v * s

    if (emojiId == "kiss_lips") {
      // Sculpted glossy 3D ruby lips
      canvas.drawOval(RectF(sx(20f), sy(76f), sx(80f), sy(89f)), fillPaint(Color.argb(55, 120, 22, 46)))
      val topLip = Path().apply {
        moveTo(sx(13f), sy(52f))
        cubicTo(sx(22f), sy(32f), sx(41f), sy(28f), sx(50f), sy(40f))
        cubicTo(sx(59f), sy(28f), sx(78f), sy(32f), sx(87f), sy(52f))
        cubicTo(sx(74f), sy(49f), sx(60f), sy(54f), sx(50f), sy(56f))
        cubicTo(sx(40f), sy(54f), sx(26f), sy(49f), sx(13f), sy(52f))
        close()
      }
      val topPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        shader = LinearGradient(0f, sy(29f), 0f, sy(56f), Color.parseColor("#FF5277"), Color.parseColor("#B8163B"), Shader.TileMode.CLAMP)
      }
      canvas.drawPath(topLip, topPaint)
      canvas.drawPath(topLip, strokePaint(Color.parseColor("#7B112B"), 1.6f * s))

      val botLip = Path().apply {
        moveTo(sx(13f), sy(52f))
        cubicTo(sx(23f), sy(73f), sx(38f), sy(78f), sx(50f), sy(78f))
        cubicTo(sx(62f), sy(78f), sx(77f), sy(73f), sx(87f), sy(52f))
        cubicTo(sx(74f), sy(51f), sx(61f), sy(55f), sx(50f), sy(57f))
        cubicTo(sx(39f), sy(55f), sx(26f), sy(51f), sx(13f), sy(52f))
        close()
      }
      val botPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        shader = LinearGradient(0f, sy(51f), 0f, sy(78f), Color.parseColor("#E6224C"), Color.parseColor("#930D2B"), Shader.TileMode.CLAMP)
      }
      canvas.drawPath(botLip, botPaint)
      canvas.drawPath(botLip, strokePaint(Color.parseColor("#7B112B"), 1.6f * s))

      canvas.drawOval(RectF(sx(31f), sy(61f), sx(56f), sy(70f)), fillPaint(Color.argb(130, 255, 255, 255)))
      canvas.drawCircle(sx(63f), sy(63f), 3.0f * s, fillPaint(Color.argb(120, 255, 255, 255)))
      drawHeartShape(canvas, sx(79f), sy(26f), 11f * s, Color.parseColor("#E53955"), true)
      return bmp
    }

    val (cTop, cMid, cBot) = when (emojiId) {
      "fire_desire" -> Triple("#FFC371", "#F46036", "#A81D2D")
      "lip_bite", "shy_flirt" -> Triple("#FFE9DE", "#F9B09F", "#CC685D")
      "pout_trip" -> Triple("#FFE0B2", "#F79D4E", "#C44D29")
      "sleepy_head" -> Triple("#FCEB9C", "#E8BD5E", "#A87D2F")
      "low_battery" -> Triple("#EFE4B8", "#D3B86A", "#8E7334")
      else -> Triple("#FFF29C", "#F7BA3E", "#C97814")
    }

    // Soft drop shadow
    canvas.drawOval(RectF(sx(20f), sy(83f), sx(80f), sy(96f)), fillPaint(Color.argb(42, 24, 37, 56)))

    // 3D sphere body
    val spherePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
      shader = RadialGradient(
        sx(36f), sy(30f), 64f * s,
        intArrayOf(Color.parseColor(cTop), Color.parseColor(cMid), Color.parseColor(cBot)),
        floatArrayOf(0f, 0.56f, 1f),
        Shader.TileMode.CLAMP
      )
    }
    canvas.drawCircle(sx(50f), sy(49f), 40f * s, spherePaint)

    // Glass specular highlight
    canvas.save()
    canvas.rotate(-18f, sx(36f), sy(25f))
    canvas.drawOval(RectF(sx(18f), sy(15f), sx(54f), sy(35f)), fillPaint(Color.argb(140, 255, 255, 255)))
    canvas.restore()

    // Rosy 3D cheeks
    val blushP = Paint(Paint.ANTI_ALIAS_FLAG).apply {
      shader = RadialGradient(
        sx(26f), sy(56f), 11f * s,
        intArrayOf(Color.argb(120, 240, 106, 120), Color.argb(0, 240, 106, 120)),
        null, Shader.TileMode.CLAMP
      )
    }
    canvas.drawCircle(sx(26f), sy(56f), 11f * s, blushP)
    val blushR = Paint(Paint.ANTI_ALIAS_FLAG).apply {
      shader = RadialGradient(
        sx(74f), sy(56f), 11f * s,
        intArrayOf(Color.argb(120, 240, 106, 120), Color.argb(0, 240, 106, 120)),
        null, Shader.TileMode.CLAMP
      )
    }
    canvas.drawCircle(sx(74f), sy(56f), 11f * s, blushR)

    val ink = Color.parseColor("#3D220B")
    when (emojiId) {
      "lip_bite" -> {
        canvas.drawArc(RectF(sx(22f), sy(30f), sx(42f), sy(41f)), 200f, 140f, false, strokePaint(ink, 2.8f * s))
        canvas.drawArc(RectF(sx(58f), sy(26f), sx(78f), sy(37f)), 200f, 140f, false, strokePaint(ink, 2.8f * s))
        canvas.drawCircle(sx(33f), sy(45f), 4.8f * s, fillPaint(Color.WHITE))
        canvas.drawCircle(sx(34f), sy(45.5f), 3.4f * s, fillPaint(ink))
        canvas.drawCircle(sx(67f), sy(45f), 4.8f * s, fillPaint(Color.WHITE))
        canvas.drawCircle(sx(66f), sy(45.5f), 3.4f * s, fillPaint(ink))
        canvas.drawOval(RectF(sx(32f), sy(58f), sx(68f), sy(77f)), fillPaint(Color.parseColor("#E6264E")))
        canvas.drawRoundRect(RectF(sx(50f), sy(62f), sx(63f), sy(69f)), 2f * s, 2f * s, fillPaint(Color.WHITE))
        canvas.drawOval(RectF(sx(38f), sy(69f), sx(50f), sy(74f)), fillPaint(Color.argb(145, 255, 255, 255)))
        drawHeartShape(canvas, sx(81f), sy(22f), 9.5f * s, Color.parseColor("#E53955"), true)
      }
      "fire_desire" -> {
        canvas.drawOval(RectF(sx(38f), sy(6f), sx(62f), sy(30f)), fillPaint(Color.parseColor("#FF6B2B")))
        canvas.drawOval(RectF(sx(43f), sy(12f), sx(57f), sy(26f)), fillPaint(Color.parseColor("#FFE066")))
        canvas.drawLine(sx(22f), sy(38f), sx(42f), sy(43f), strokePaint(Color.parseColor("#4D1912"), 3.2f * s))
        canvas.drawLine(sx(78f), sy(38f), sx(58f), sy(43f), strokePaint(Color.parseColor("#4D1912"), 3.2f * s))
        canvas.drawCircle(sx(33f), sy(49f), 5.5f * s, fillPaint(Color.WHITE))
        canvas.drawCircle(sx(34f), sy(49f), 3.2f * s, fillPaint(Color.parseColor("#36110D")))
        canvas.drawCircle(sx(67f), sy(49f), 5.5f * s, fillPaint(Color.WHITE))
        canvas.drawCircle(sx(66f), sy(49f), 3.2f * s, fillPaint(Color.parseColor("#36110D")))
        canvas.drawArc(RectF(sx(34f), sy(56f), sx(68f), sy(73f)), 10f, 145f, false, strokePaint(Color.parseColor("#4D1912"), 3.2f * s))
      }
      "wink_kiss" -> {
        canvas.drawOval(RectF(sx(27f), sy(37f), sx(39f), sy(53f)), fillPaint(ink))
        canvas.drawCircle(sx(31f), sy(42f), 2.2f * s, fillPaint(Color.WHITE))
        canvas.drawArc(RectF(sx(58f), sy(39f), sx(76f), sy(52f)), 195f, 150f, false, strokePaint(ink, 3.6f * s))
        canvas.drawOval(RectF(sx(44f), sy(61f), sx(57f), sy(74f)), strokePaint(Color.parseColor("#B81D3B"), 3.5f * s))
        drawHeartShape(canvas, sx(79f), sy(58f), 11f * s, Color.parseColor("#E53955"), true)
      }
      "pout_trip" -> {
        canvas.drawLine(sx(22f), sy(34f), sx(42f), sy(40f), strokePaint(Color.parseColor("#4D1912"), 3.5f * s))
        canvas.drawLine(sx(78f), sy(34f), sx(58f), sy(40f), strokePaint(Color.parseColor("#4D1912"), 3.5f * s))
        canvas.drawCircle(sx(33f), sy(48f), 5.2f * s, fillPaint(ink))
        canvas.drawCircle(sx(67f), sy(48f), 5.2f * s, fillPaint(ink))
        canvas.drawArc(RectF(sx(34f), sy(62f), sx(66f), sy(77f)), 200f, 140f, false, strokePaint(Color.parseColor("#4D1912"), 3.4f * s))
      }
      "sleepy_head" -> {
        canvas.drawArc(RectF(sx(23f), sy(42f), sx(43f), sy(54f)), 15f, 150f, false, strokePaint(ink, 3.4f * s))
        canvas.drawArc(RectF(sx(57f), sy(42f), sx(77f), sy(54f)), 15f, 150f, false, strokePaint(ink, 3.4f * s))
        canvas.drawOval(RectF(sx(44f), sy(60f), sx(56f), sy(74f)), fillPaint(Color.parseColor("#6B3715")))
        val zp = Paint(Paint.ANTI_ALIAS_FLAG).apply {
          color = Color.parseColor("#2B548A")
          textSize = 15f * s
          isFakeBoldText = true
        }
        canvas.drawText("Zzz", sx(62f), sy(24f), zp)
      }
      "miss_you", "needy_eyes" -> {
        canvas.drawCircle(sx(33f), sy(47f), 9.2f * s, fillPaint(Color.parseColor("#2A1707")))
        canvas.drawCircle(sx(30f), sy(43.5f), 3.2f * s, fillPaint(Color.WHITE))
        canvas.drawCircle(sx(67f), sy(47f), 9.2f * s, fillPaint(Color.parseColor("#2A1707")))
        canvas.drawCircle(sx(64f), sy(43.5f), 3.2f * s, fillPaint(Color.WHITE))
        canvas.drawArc(RectF(sx(37f), sy(63f), sx(63f), sy(78f)), 200f, 140f, false, strokePaint(ink, 3.0f * s))
      }
      "low_battery" -> {
        canvas.drawLine(sx(24f), sy(46f), sx(42f), sy(46f), strokePaint(ink, 3.5f * s))
        canvas.drawLine(sx(58f), sy(46f), sx(76f), sy(46f), strokePaint(ink, 3.5f * s))
        canvas.drawArc(RectF(sx(38f), sy(62f), sx(62f), sy(75f)), 200f, 140f, false, strokePaint(ink, 3.0f * s))
        canvas.drawRoundRect(RectF(sx(59f), sy(70f), sx(85f), sy(84f)), 3f * s, 3f * s, fillPaint(Color.parseColor("#FAF7F0")))
        canvas.drawRoundRect(RectF(sx(59f), sy(70f), sx(85f), sy(84f)), 3f * s, 3f * s, strokePaint(ink, 1.4f * s))
        canvas.drawRect(sx(62f), sy(73f), sx(69f), sy(81f), fillPaint(Color.parseColor("#B33A2E")))
      }
      else -> {
        // Default / heart_eyes / warm_hug / shy_flirt / melt_love / goofy_tongue / coffee_coma / hungry_drool
        drawHeartShape(canvas, sx(33f), sy(44f), 14f * s, Color.parseColor("#E52E4D"), true)
        drawHeartShape(canvas, sx(67f), sy(44f), 14f * s, Color.parseColor("#E52E4D"), true)
        val smile = Path().apply {
          moveTo(sx(30f), sy(61f))
          quadTo(sx(50f), sy(83f), sx(70f), sy(61f))
          close()
        }
        canvas.drawPath(smile, fillPaint(Color.parseColor("#7A1D1B")))
        canvas.drawArc(RectF(sx(34f), sy(58f), sx(66f), sy(67f)), 10f, 160f, false, strokePaint(Color.WHITE, 2.8f * s))
      }
    }
    return bmp
  }

  fun drawAvatarArtwork(
    partner: AvatarSpec,
    me: AvatarSpec,
    partnerMoodEmoji: String,
    isUnder100m: Boolean,
    widthPx: Int = 180,
    heightPx: Int = 160
  ): Bitmap {
    val bmp = Bitmap.createBitmap(widthPx, heightPx, Bitmap.Config.ARGB_8888)
    val canvas = Canvas(bmp)

    if (isUnder100m) {
      val r = heightPx * 0.34f
      drawPerson(canvas, widthPx * 0.32f, heightPx * 0.56f, r, partner)
      drawPerson(canvas, widthPx * 0.68f, heightPx * 0.56f, r, me)
      drawHeartShape(canvas, widthPx * 0.50f, heightPx * 0.22f, 14f, Color.parseColor("#C9932E"), true)
    } else {
      drawPerson(canvas, widthPx * 0.45f, heightPx * 0.54f, heightPx * 0.41f, partner)
      val badgeSize = (heightPx * 0.42f).toInt().coerceAtLeast(42)
      val emojiBmp = drawMoodEmoji3D(partnerMoodEmoji, badgeSize)
      canvas.drawBitmap(emojiBmp, widthPx - badgeSize - 2f, 4f, null)
    }

    return bmp
  }

  fun drawMiniMap(
    meLat: Double,
    meLng: Double,
    partnerLat: Double,
    partnerLng: Double,
    myName: String,
    partnerName: String,
    shortDistance: String,
    isUnder100m: Boolean,
    bothReady: Boolean,
    widthPx: Int = 520,
    heightPx: Int = 190
  ): Bitmap {
    val bmp = Bitmap.createBitmap(widthPx, heightPx, Bitmap.Config.ARGB_8888)
    val canvas = Canvas(bmp)
    val w = widthPx.toFloat()
    val h = heightPx.toFloat()

    val clipPath = Path().apply { addRoundRect(RectF(0f, 0f, w, h), 18f, 18f, Path.Direction.CW) }
    canvas.save()
    canvas.clipPath(clipPath)

    // Warm paper map ground
    canvas.drawRect(0f, 0f, w, h, fillPaint(Color.parseColor("#ECE5D5")))

    // Soft park blocks
    val parkPaint = fillPaint(Color.parseColor("#D8E3D0"))
    canvas.drawRoundRect(RectF(w * 0.05f, h * 0.14f, w * 0.28f, h * 0.52f), 14f, 14f, parkPaint)
    canvas.drawRoundRect(RectF(w * 0.66f, h * 0.48f, w * 0.94f, h * 0.88f), 16f, 16f, parkPaint)

    // Street grid & avenues
    val minorRoad = strokePaint(Color.parseColor("#F7F3EA"), 5f)
    val majorRoad = strokePaint(Color.parseColor("#FAF7F0"), 9f)
    val edgeRoad = strokePaint(Color.parseColor("#DDD4C0"), 11f)
    for (i in 1..4) {
      val x = w * i / 5f
      canvas.drawLine(x, 0f, x, h, minorRoad)
    }
    for (j in 1..2) {
      val y = h * j / 3f
      canvas.drawLine(0f, y, w, y, minorRoad)
    }
    val avePath = Path().apply {
      moveTo(0f, h * 0.72f)
      cubicTo(w * 0.3f, h * 0.66f, w * 0.58f, h * 0.28f, w, h * 0.36f)
    }
    canvas.drawPath(avePath, edgeRoad)
    canvas.drawPath(avePath, majorRoad)

    // Project real coordinates into padded box
    val padX = w * 0.20f
    val padY = h * 0.30f
    val spanLat = kotlin.math.abs(meLat - partnerLat)
    val spanLng = kotlin.math.abs(meLng - partnerLng)
    val safeSpanLat = max(spanLat, 0.004)
    val safeSpanLng = max(spanLng, 0.006)
    val midLat = (meLat + partnerLat) / 2.0
    val midLng = (meLng + partnerLng) / 2.0

    fun toPoint(lat: Double, lng: Double): Pair<Float, Float> {
      val nx = ((lng - midLng) / (safeSpanLng * 1.45)).toFloat().coerceIn(-0.5f, 0.5f)
      val ny = (-(lat - midLat) / (safeSpanLat * 1.45)).toFloat().coerceIn(-0.5f, 0.5f)
      return Pair(w * 0.5f + nx * (w - padX * 2f), h * 0.54f + ny * (h - padY * 2f))
    }

    val (meX, meY) = if (bothReady && !isUnder100m) toPoint(meLat, meLng) else Pair(w * 0.26f, h * 0.60f)
    val (ptX, ptY) = if (bothReady && !isUnder100m) toPoint(partnerLat, partnerLng) else Pair(w * 0.74f, h * 0.48f)

    if (isUnder100m) {
      val midX = w * 0.5f
      val midY = h * 0.56f
      canvas.drawCircle(midX, midY, 34f, fillPaint(Color.argb(46, 63, 125, 92)))
      canvas.drawCircle(midX, midY, 22f, fillPaint(Color.parseColor("#3F7D5C")))
      canvas.drawCircle(midX, midY, 22f, strokePaint(Color.parseColor("#FAF7F0"), 3.5f))
      drawHeartShape(canvas, midX, midY + 1f, 11f, Color.parseColor("#FAF7F0"), true)
    } else {
      // Dashed navy route line
      val routePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        style = Paint.Style.STROKE
        strokeWidth = 3.5f
        color = Color.parseColor("#2B548A")
        pathEffect = DashPathEffect(floatArrayOf(10f, 8f), 0f)
        strokeCap = Paint.Cap.ROUND
      }
      val route = Path().apply {
        moveTo(meX, meY)
        quadTo((meX + ptX) * 0.5f, min(meY, ptY) - 24f, ptX, ptY)
      }
      canvas.drawPath(route, routePaint)

      // My pin (navy)
      canvas.drawCircle(meX, meY, 15f, fillPaint(Color.argb(45, 43, 84, 138)))
      canvas.drawCircle(meX, meY, 9f, fillPaint(Color.parseColor("#2B548A")))
      canvas.drawCircle(meX, meY, 9f, strokePaint(Color.parseColor("#FAF7F0"), 2.8f))

      // Partner pin (honey gold)
      canvas.drawCircle(ptX, ptY, 15f, fillPaint(Color.argb(55, 201, 147, 46)))
      canvas.drawCircle(ptX, ptY, 9f, fillPaint(Color.parseColor("#C9932E")))
      canvas.drawCircle(ptX, ptY, 9f, strokePaint(Color.parseColor("#FAF7F0"), 2.8f))

      // Short pin labels
      val labelBg = fillPaint(Color.argb(230, 250, 247, 240))
      val labelTxt = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = Color.parseColor("#182538")
        textSize = 15f
        isFakeBoldText = true
      }
      val meShort = myName.take(10)
      val ptShort = partnerName.take(10)
      val meTw = labelTxt.measureText(meShort)
      val ptTw = labelTxt.measureText(ptShort)
      canvas.drawRoundRect(RectF(meX - meTw / 2f - 8f, meY + 13f, meX + meTw / 2f + 8f, meY + 34f), 8f, 8f, labelBg)
      canvas.drawText(meShort, meX - meTw / 2f, meY + 28.5f, labelTxt)
      canvas.drawRoundRect(RectF(ptX - ptTw / 2f - 8f, ptY + 13f, ptX + ptTw / 2f + 8f, ptY + 34f), 8f, 8f, labelBg)
      canvas.drawText(ptShort, ptX - ptTw / 2f, ptY + 28.5f, labelTxt)
    }

    // Top-left "CANLI HARİTA" badge
    val tagBg = fillPaint(Color.argb(235, 250, 247, 240))
    val tagBorder = strokePaint(Color.argb(40, 24, 37, 56), 1.5f)
    val tagRect = RectF(14f, 12f, 148f, 38f)
    canvas.drawRoundRect(tagRect, 10f, 10f, tagBg)
    canvas.drawRoundRect(tagRect, 10f, 10f, tagBorder)
    canvas.drawCircle(29f, 25f, 4.5f, fillPaint(Color.parseColor("#3F7D5C")))
    val tagText = Paint(Paint.ANTI_ALIAS_FLAG).apply {
      color = Color.parseColor("#182538")
      textSize = 13.5f
      isFakeBoldText = true
    }
    canvas.drawText("CANLI HARİTA", 40f, 29.5f, tagText)

    // Top-right distance badge
    val distLabel = if (isUnder100m) "Yan yana" else shortDistance
    val distPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
      color = Color.parseColor("#7A5714")
      textSize = 14f
      isFakeBoldText = true
    }
    val dtw = distPaint.measureText(distLabel)
    val dRect = RectF(w - dtw - 34f, 12f, w - 14f, 38f)
    canvas.drawRoundRect(dRect, 10f, 10f, fillPaint(Color.parseColor("#F4E9C8")))
    canvas.drawText(distLabel, w - dtw - 24f, 29.5f, distPaint)

    canvas.restore()
    return bmp
  }

  private fun parsePath(d: String, sx: Float, sy: Float): Path {
    val path = Path()
    val tokens = Regex("[A-Za-z]|[-+]?[0-9]*[.][0-9]+|[-+]?[0-9]+").findAll(d).map { it.value }.toList()
    var i = 0
    var cmd = "M"
    while (i < tokens.size) {
      val t = tokens[i]
      if (t.length == 1 && t[0].isLetter()) {
        cmd = t
        i++
        continue
      }
      fun nextF(): Float = tokens.getOrNull(i++)?.toFloatOrNull() ?: 0f
      when (cmd) {
        "M" -> {
          path.moveTo(nextF() * sx, nextF() * sy)
          cmd = "L"
        }
        "m" -> {
          path.rMoveTo(nextF() * sx, nextF() * sy)
          cmd = "l"
        }
        "L" -> path.lineTo(nextF() * sx, nextF() * sy)
        "l" -> path.rLineTo(nextF() * sx, nextF() * sy)
        "Q" -> path.quadTo(nextF() * sx, nextF() * sy, nextF() * sx, nextF() * sy)
        "C" -> path.cubicTo(nextF() * sx, nextF() * sy, nextF() * sx, nextF() * sy, nextF() * sx, nextF() * sy)
        else -> i++
      }
    }
    return path
  }

  fun drawMiniCanvas(
    strokesJson: JSONArray?,
    textsJson: JSONArray?,
    stampsJson: JSONArray?,
    showInitialArt: Boolean,
    widthPx: Int = 240,
    heightPx: Int = 128
  ): Bitmap {
    val bmp = Bitmap.createBitmap(widthPx, heightPx, Bitmap.Config.ARGB_8888)
    val canvas = Canvas(bmp)
    val bgRect = RectF(0f, 0f, widthPx.toFloat(), heightPx.toFloat())
    canvas.drawRoundRect(bgRect, 14f, 14f, fillPaint(Color.parseColor("#FAF6EC")))

    val dotPaint = fillPaint(Color.parseColor("#DDD3BF"))
    var y = 14f
    while (y < heightPx - 8f) {
      var x = 14f
      while (x < widthPx - 8f) {
        canvas.drawCircle(x, y, 1.5f, dotPaint)
        x += 18f
      }
      y += 18f
    }

    val sx = widthPx / 380f
    val sy = heightPx / 260f

    if (showInitialArt) {
      drawHeartShape(canvas, widthPx * 0.43f, heightPx * 0.52f, 20f, Color.parseColor("#2B548A"), false)
      drawHeartShape(canvas, widthPx * 0.57f, heightPx * 0.52f, 20f, Color.parseColor("#C9932E"), false)
    }

    if (strokesJson != null) {
      val count = strokesJson.length().coerceAtMost(40)
      for (idx in 0 until count) {
        val item = strokesJson.optJSONObject(idx) ?: continue
        val d = item.optString("d", "")
        if (d.isBlank()) continue
        val color = parseColorSafe(item.optString("color"), Color.parseColor("#2B548A"))
        val w = (item.optDouble("width", 4.0).toFloat() * sx * 1.1f).coerceIn(1.8f, 9f)
        canvas.drawPath(parsePath(d, sx, sy), strokePaint(color, w))
      }
    }

    if (stampsJson != null) {
      val count = stampsJson.length().coerceAtMost(12)
      for (idx in 0 until count) {
        val item = stampsJson.optJSONObject(idx) ?: continue
        val kind = item.optString("kind", "heart")
        val cx = (item.optDouble("cx", 190.0).toFloat() * sx).coerceIn(14f, widthPx - 14f)
        val cy = (item.optDouble("cy", 130.0).toFloat() * sy).coerceIn(14f, heightPx - 14f)
        when (kind) {
          "cherry" -> {
            canvas.drawCircle(cx - 5f, cy + 4f, 5.5f, fillPaint(Color.parseColor("#C23B4B")))
            canvas.drawCircle(cx + 5f, cy + 3f, 5.5f, fillPaint(Color.parseColor("#D44658")))
            canvas.drawLine(cx - 4f, cy - 1f, cx + 1f, cy - 10f, strokePaint(Color.parseColor("#4F7D42"), 2f))
            canvas.drawLine(cx + 4f, cy - 2f, cx + 1f, cy - 10f, strokePaint(Color.parseColor("#4F7D42"), 2f))
          }
          "avocado" -> {
            canvas.drawOval(RectF(cx - 7f, cy - 9f, cx + 7f, cy + 9f), fillPaint(Color.parseColor("#6E9E47")))
            canvas.drawCircle(cx, cy + 2f, 3.6f, fillPaint(Color.parseColor("#7A4929")))
          }
          "tangerine" -> {
            canvas.drawCircle(cx, cy, 7f, fillPaint(Color.parseColor("#EE8426")))
            canvas.drawOval(RectF(cx + 1f, cy - 11f, cx + 8f, cy - 5f), fillPaint(Color.parseColor("#4F8B46")))
          }
          "caterpillar" -> {
            for (k in 0..3) {
              canvas.drawCircle(cx - 9f + k * 6f, cy + sin(k.toDouble()).toFloat() * 2f, 4f, fillPaint(Color.parseColor("#6FA848")))
            }
          }
          "star" -> {
            val sp = Path()
            for (p in 0..9) {
              val ang = Math.PI / 5.0 * p - Math.PI / 2.0
              val r = if (p % 2 == 0) 9f else 4f
              val px = cx + (cos(ang) * r).toFloat()
              val py = cy + (sin(ang) * r).toFloat()
              if (p == 0) sp.moveTo(px, py) else sp.lineTo(px, py)
            }
            sp.close()
            canvas.drawPath(sp, fillPaint(Color.parseColor("#C9932E")))
          }
          else -> drawHeartShape(canvas, cx, cy, 8f, parseColorSafe(item.optString("color"), Color.parseColor("#C9932E")), true)
        }
      }
    }

    if (textsJson != null) {
      val count = textsJson.length().coerceAtMost(6)
      for (idx in 0 until count) {
        val item = textsJson.optJSONObject(idx) ?: continue
        val text = item.optString("text", "").take(22)
        if (text.isBlank()) continue
        val color = parseColorSafe(item.optString("color"), Color.parseColor("#182538"))
        val tx = (item.optDouble("x", 40.0).toFloat() * sx).coerceIn(10f, widthPx - 28f)
        val ty = (item.optDouble("y", 110.0).toFloat() * sy).coerceIn(18f, heightPx - 10f)
        val txtPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
          this.color = color
          textSize = 14f
          isFakeBoldText = true
        }
        canvas.drawText(text, tx, ty, txtPaint)
      }
    }

    return bmp
  }
}
`,
  'IkimizWidgetRemoteSync.kt': `package ${PACKAGE_NAME}.widget

import android.app.AlarmManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.os.SystemClock
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.net.HttpURLConnection
import java.net.URL
import java.util.concurrent.Executors
import kotlin.math.atan2
import kotlin.math.cos
import kotlin.math.max
import kotlin.math.roundToInt
import kotlin.math.sin
import kotlin.math.sqrt

object IkimizWidgetRemoteSync {
  const val ACTION_REFRESH_NOW = "${ACTION_REFRESH_NOW}"
  private const val STATE_FILE = "ikimiz_widget_state.json"
  private const val META_MARKER = "__IKMZ__:"
  private val executor = Executors.newSingleThreadExecutor()

  private fun findStateFile(context: Context): File? {
    val candidates = listOf(
      File(context.filesDir, STATE_FILE),
      File(context.noBackupFilesDir, STATE_FILE)
    ).filter { it.exists() && it.isFile }
    return candidates.maxByOrNull { it.lastModified() }
  }

  private fun httpGetJson(urlString: String, anonKey: String, accessToken: String?): String? {
    var conn: HttpURLConnection? = null
    return try {
      conn = URL(urlString).openConnection() as HttpURLConnection
      conn.requestMethod = "GET"
      conn.connectTimeout = 4500
      conn.readTimeout = 4500
      conn.setRequestProperty("apikey", anonKey)
      val bearer = if (!accessToken.isNullOrBlank()) accessToken else anonKey
      conn.setRequestProperty("Authorization", "Bearer $bearer")
      conn.setRequestProperty("Accept", "application/json")
      if (conn.responseCode in 200..299) {
        conn.inputStream.bufferedReader(Charsets.UTF_8).use { it.readText() }
      } else {
        null
      }
    } catch (_: Throwable) {
      null
    } finally {
      conn?.disconnect()
    }
  }

  private fun distanceKm(lat1: Double, lon1: Double, lat2: Double, lon2: Double): Double {
    val r = 6371.0
    val dLat = Math.toRadians(lat2 - lat1)
    val dLon = Math.toRadians(lon2 - lon1)
    val a = sin(dLat / 2) * sin(dLat / 2) +
      cos(Math.toRadians(lat1)) * cos(Math.toRadians(lat2)) *
      sin(dLon / 2) * sin(dLon / 2)
    return r * 2 * atan2(sqrt(a), sqrt(1 - a))
  }

  private fun formatDistance(km: Double): String {
    return when {
      km < 0.1 -> "\${max(15, (km * 1000).roundToInt())} m"
      km < 1.0 -> "\${(km * 1000).roundToInt()} m"
      else -> "\${String.format(java.util.Locale.US, "%.1f", km).replace('.', ',')} km"
    }
  }

  fun schedulePeriodicSync(context: Context) {
    try {
      val alarm = context.getSystemService(Context.ALARM_SERVICE) as? AlarmManager ?: return
      val intent = Intent(context, IkimizWidget4x2Provider::class.java).apply {
        action = ACTION_REFRESH_NOW
      }
      val pi = PendingIntent.getBroadcast(
        context, 4901, intent,
        PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
      )
      alarm.setInexactRepeating(
        AlarmManager.ELAPSED_REALTIME,
        SystemClock.elapsedRealtime() + 900_000L,
        900_000L,
        pi
      )
    } catch (_: Throwable) {
    }
  }

  fun syncFromSupabaseAsync(
    context: Context,
    pendingResult: BroadcastReceiver.PendingResult? = null
  ) {
    val appCtx = context.applicationContext
    executor.execute {
      try {
        val stateFile = findStateFile(appCtx) ?: return@execute
        val obj = JSONObject(stateFile.readText(Charsets.UTF_8))
        val supabaseUrl = obj.optString("supabaseUrl", "").trimEnd('/')
        val anonKey = obj.optString("supabaseAnonKey", "")
        val coupleId = obj.optString("coupleId", "")
        val accessToken = obj.optString("accessToken", "")
        val myRole = obj.optString("myRole", "partner_a")
        val partnerRole = if (myRole == "partner_a") "partner_b" else "partner_a"

        if (supabaseUrl.isBlank() || anonKey.isBlank() || coupleId.isBlank()) {
          IkimizWidgetUpdater.updateAll(appCtx)
          return@execute
        }

        val profilesRaw = httpGetJson(
          "\$supabaseUrl/rest/v1/profiles?couple_id=eq.\$coupleId&select=role,name,hair_style,hair_color,shirt_color,activity,feeling_text,lat,lng",
          anonKey, accessToken
        )
        if (!profilesRaw.isNullOrBlank()) {
          val arr = JSONArray(profilesRaw)
          var meLat = obj.optDouble("meLat", 36.86644)
          var meLng = obj.optDouble("meLng", 30.63031)
          var ptLat = obj.optDouble("partnerLat", 36.88694)
          var ptLng = obj.optDouble("partnerLng", 30.70333)
          var meGps = false
          var ptGps = false

          for (i in 0 until arr.length()) {
            val row = arr.optJSONObject(i) ?: continue
            val role = row.optString("role", "")
            val rawFeeling = row.optString("feeling_text", "")
            val markerIdx = rawFeeling.indexOf(META_MARKER)
            val plainFeeling = if (markerIdx >= 0) rawFeeling.substring(0, markerIdx).trim() else rawFeeling.trim()
            val metaObj = if (markerIdx >= 0) {
              try { JSONObject(rawFeeling.substring(markerIdx + META_MARKER.length)) } catch (_: Throwable) { null }
            } else null

            if (role == partnerRole) {
              val name = row.optString("name", "")
              if (name.isNotBlank()) obj.put("partnerName", name)
              val act = row.optString("activity", "")
              if (act.isNotBlank()) obj.put("partnerActivity", act)
              if (plainFeeling.isNotBlank()) obj.put("partnerFeeling", plainFeeling)
              if (!row.isNull("lat")) ptLat = row.optDouble("lat", ptLat)
              if (!row.isNull("lng")) ptLng = row.optDouble("lng", ptLng)
              ptGps = metaObj?.optBoolean("gps", ptGps) ?: ptGps
              val emoji = metaObj?.optString("em", "")
              if (!emoji.isNullOrBlank()) obj.put("partnerMoodEmoji", emoji)
              val av = obj.optJSONObject("partnerAvatar") ?: JSONObject()
              av.put("hairStyle", metaObj?.optString("hs", row.optString("hair_style", "curly")) ?: "curly")
              av.put("hairColor", row.optString("hair_color", av.optString("hairColor", "#2C221E")))
              av.put("shirtColor", row.optString("shirt_color", av.optString("shirtColor", "#1E3A5F")))
              av.put("glasses", metaObj?.optString("gl", av.optString("glasses", "none")) ?: "none")
              obj.put("partnerAvatar", av)
            } else if (role == myRole) {
              if (!row.isNull("lat")) meLat = row.optDouble("lat", meLat)
              if (!row.isNull("lng")) meLng = row.optDouble("lng", meLng)
              meGps = metaObj?.optBoolean("gps", meGps) ?: meGps
              val emoji = metaObj?.optString("em", "")
              if (!emoji.isNullOrBlank()) obj.put("myMoodEmoji", emoji)
            }
          }

          obj.put("meLat", meLat)
          obj.put("meLng", meLng)
          obj.put("partnerLat", ptLat)
          obj.put("partnerLng", ptLng)
          val bothReady = meGps && ptGps
          obj.put("bothLocationsReady", bothReady)
          if (bothReady) {
            val dKm = distanceKm(meLat, meLng, ptLat, ptLng)
            val shortD = formatDistance(dKm)
            val under100 = dKm <= 0.1
            obj.put("isUnder100m", under100)
            obj.put("shortDistance", shortD)
            obj.put("distanceLabel", if (under100) "\$shortD · Yan yana" else "Aranızda \$shortD")
          }
        }

        val couplesRaw = httpGetJson(
          "\$supabaseUrl/rest/v1/couples?id=eq.\$coupleId&select=streak_days",
          anonKey, accessToken
        )
        if (!couplesRaw.isNullOrBlank()) {
          val cArr = JSONArray(couplesRaw)
          if (cArr.length() > 0) {
            val cRow = cArr.optJSONObject(0)
            if (cRow != null && cRow.has("streak_days")) {
              obj.put("streakDays", cRow.optInt("streak_days", obj.optInt("streakDays", 0)))
            }
          }
        }

        val canvasRaw = httpGetJson(
          "\$supabaseUrl/rest/v1/canvas_notes?couple_id=eq.\$coupleId&select=author_name,strokes_json,texts_json,stamps_json",
          anonKey, accessToken
        )
        if (!canvasRaw.isNullOrBlank()) {
          val nArr = JSONArray(canvasRaw)
          if (nArr.length() > 0) {
            val nRow = nArr.optJSONObject(0)
            if (nRow != null) {
              val author = nRow.optString("author_name", "")
              if (author.isNotBlank()) obj.put("drawingAuthor", author)
              val strokes = nRow.optJSONArray("strokes_json")
              if (strokes != null) {
                obj.put("canvasShowInitialArt", strokes.length() == 0)
              }
              val texts = nRow.optJSONArray("texts_json")
              if (texts != null) obj.put("canvasTexts", texts)
              val stamps = nRow.optJSONArray("stamps_json")
              if (stamps != null) obj.put("canvasStamps", stamps)
            }
          }
        }

        obj.put("updatedAt", System.currentTimeMillis())
        stateFile.writeText(obj.toString(), Charsets.UTF_8)
        IkimizWidgetUpdater.updateAll(appCtx)
      } catch (_: Throwable) {
        try {
          IkimizWidgetUpdater.updateAll(appCtx)
        } catch (_: Throwable) {
        }
      } finally {
        try {
          pendingResult?.finish()
        } catch (_: Throwable) {
        }
      }
    }
  }
}
`,
  'IkimizWidgetUpdater.kt': `package ${PACKAGE_NAME}.widget

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.widget.RemoteViews
import ${PACKAGE_NAME}.R
import org.json.JSONArray
import org.json.JSONObject
import java.io.File

object IkimizWidgetUpdater {
  private const val STATE_FILE = "ikimiz_widget_state.json"

  private data class Snapshot(
    val partnerName: String,
    val myName: String,
    val partnerActivity: String,
    val partnerFeeling: String,
    val partnerMoodEmoji: String,
    val distanceLabel: String,
    val shortDistance: String,
    val badgeLabel: String,
    val drawingAuthor: String,
    val isUnder100m: Boolean,
    val bothLocationsReady: Boolean,
    val meLat: Double,
    val meLng: Double,
    val partnerLat: Double,
    val partnerLng: Double,
    val partnerPressedToday: Boolean,
    val mePressedToday: Boolean,
    val partnerAvatar: IkimizWidgetArtwork.AvatarSpec,
    val myAvatar: IkimizWidgetArtwork.AvatarSpec,
    val canvasShowInitialArt: Boolean,
    val canvasStrokes: JSONArray?,
    val canvasTexts: JSONArray?,
    val canvasStamps: JSONArray?
  )

  private fun parseAvatar(obj: JSONObject?, defaultGender: String): IkimizWidgetArtwork.AvatarSpec {
    if (obj == null) return IkimizWidgetArtwork.AvatarSpec(gender = defaultGender)
    return IkimizWidgetArtwork.AvatarSpec(
      gender = obj.optString("gender", defaultGender).ifBlank { defaultGender },
      hairStyle = obj.optString("hairStyle", "curly").ifBlank { "curly" },
      hairColor = obj.optString("hairColor", "#2C221E").ifBlank { "#2C221E" },
      shirtColor = obj.optString("shirtColor", "#1E3A5F").ifBlank { "#1E3A5F" },
      glasses = obj.optString("glasses", "none").ifBlank { "none" }
    )
  }

  private fun loadSnapshot(context: Context): Snapshot {
    val candidates = listOf(
      File(context.filesDir, STATE_FILE),
      File(context.noBackupFilesDir, STATE_FILE)
    ).filter { it.exists() && it.isFile }

    val latest = candidates.maxByOrNull { it.lastModified() }
    if (latest != null) {
      try {
        val obj = JSONObject(latest.readText(Charsets.UTF_8))
        return Snapshot(
          partnerName = obj.optString("partnerName", "Sevgilim").ifBlank { "Sevgilim" },
          myName = obj.optString("myName", "Sen").ifBlank { "Sen" },
          partnerActivity = obj.optString("partnerActivity", "Seni düşünüyor").ifBlank { "Seni düşünüyor" },
          partnerFeeling = obj.optString("partnerFeeling", "Seni özledi").ifBlank { "Seni özledi" },
          partnerMoodEmoji = obj.optString("partnerMoodEmoji", "kiss_lips").ifBlank { "kiss_lips" },
          distanceLabel = obj.optString("distanceLabel", "İkimiz · Bağlı").ifBlank { "İkimiz · Bağlı" },
          shortDistance = obj.optString("shortDistance", "Bağlı").ifBlank { "Bağlı" },
          badgeLabel = obj.optString("badgeLabel", "1. gün").ifBlank { "1. gün" },
          drawingAuthor = obj.optString("drawingAuthor", "Ortak not").ifBlank { "Ortak not" },
          isUnder100m = obj.optBoolean("isUnder100m", false),
          bothLocationsReady = obj.optBoolean("bothLocationsReady", false),
          meLat = obj.optDouble("meLat", 36.86644),
          meLng = obj.optDouble("meLng", 30.63031),
          partnerLat = obj.optDouble("partnerLat", 36.88694),
          partnerLng = obj.optDouble("partnerLng", 30.70333),
          partnerPressedToday = obj.optBoolean("partnerPressedToday", false),
          mePressedToday = obj.optBoolean("mePressedToday", false),
          partnerAvatar = parseAvatar(obj.optJSONObject("partnerAvatar"), "female"),
          myAvatar = parseAvatar(obj.optJSONObject("myAvatar"), "male"),
          canvasShowInitialArt = obj.optBoolean("canvasShowInitialArt", true),
          canvasStrokes = obj.optJSONArray("canvasStrokes"),
          canvasTexts = obj.optJSONArray("canvasTexts"),
          canvasStamps = obj.optJSONArray("canvasStamps")
        )
      } catch (_: Throwable) {
      }
    }

    return Snapshot(
      partnerName = "Sevgilim",
      myName = "Sen",
      partnerActivity = "Bağlanmaya hazır",
      partnerFeeling = "Seni özledi",
      partnerMoodEmoji = "kiss_lips",
      distanceLabel = "İkimiz · Bağlı",
      shortDistance = "Hazır",
      badgeLabel = "1. gün",
      drawingAuthor = "Ortak not",
      isUnder100m = false,
      bothLocationsReady = false,
      meLat = 36.86644,
      meLng = 30.63031,
      partnerLat = 36.88694,
      partnerLng = 30.70333,
      partnerPressedToday = false,
      mePressedToday = false,
      partnerAvatar = IkimizWidgetArtwork.AvatarSpec(gender = "female"),
      myAvatar = IkimizWidgetArtwork.AvatarSpec(gender = "male"),
      canvasShowInitialArt = true,
      canvasStrokes = null,
      canvasTexts = null,
      canvasStamps = null
    )
  }

  private fun deepLinkPendingIntent(
    context: Context,
    requestCode: Int,
    uriString: String
  ): PendingIntent {
    val intent = Intent(Intent.ACTION_VIEW, Uri.parse(uriString)).apply {
      component = ComponentName(context.packageName, "${PACKAGE_NAME}.MainActivity")
      setPackage(context.packageName)
      addFlags(
        Intent.FLAG_ACTIVITY_NEW_TASK or
          Intent.FLAG_ACTIVITY_CLEAR_TOP or
          Intent.FLAG_ACTIVITY_SINGLE_TOP
      )
    }
    return PendingIntent.getActivity(
      context,
      requestCode,
      intent,
      PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
    )
  }

  private fun refreshBroadcastPendingIntent(context: Context): PendingIntent {
    val intent = Intent(context, IkimizWidget4x2Provider::class.java).apply {
      action = IkimizWidgetRemoteSync.ACTION_REFRESH_NOW
    }
    return PendingIntent.getBroadcast(
      context,
      4902,
      intent,
      PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
    )
  }

  fun updateAll(context: Context) {
    try {
      val manager = AppWidgetManager.getInstance(context) ?: return
      val snap = loadSnapshot(context)

      val openHomePi = deepLinkPendingIntent(context, 4101, "ikimiz://open?tab=home")
      val openMapPi = deepLinkPendingIntent(context, 4102, "ikimiz://open?tab=map")
      val nudgePi = deepLinkPendingIntent(context, 4103, "ikimiz://nudge")
      val openCanvasPi = deepLinkPendingIntent(context, 4104, "ikimiz://open?tab=draw")
      val heartPi = deepLinkPendingIntent(context, 4105, "ikimiz://heart")
      val refreshPi = refreshBroadcastPendingIntent(context)

      val heartLabelLong = when {
        snap.mePressedToday && snap.partnerPressedToday -> "♥ Seri tamam · 2/2"
        snap.mePressedToday -> "♥ Kalbin bırakıldı · 1/2"
        snap.partnerPressedToday -> "♡ Sıra sende · 1/2"
        else -> "♡ Günlük kalp · 0/2"
      }
      val heartLabelShort = when {
        snap.mePressedToday && snap.partnerPressedToday -> "♥ Kalp · 2/2"
        snap.mePressedToday || snap.partnerPressedToday -> "♥ Kalp · 1/2"
        else -> "♡ Kalp · 0/2"
      }

      val ids4x2 = manager.getAppWidgetIds(
        ComponentName(context, IkimizWidget4x2Provider::class.java)
      )
      if (ids4x2.isNotEmpty()) {
        val heroBmp = IkimizWidgetArtwork.drawAvatarArtwork(
          snap.partnerAvatar,
          snap.myAvatar,
          snap.partnerMoodEmoji,
          snap.isUnder100m,
          180,
          160
        )
        val miniCanvasBmp = IkimizWidgetArtwork.drawMiniCanvas(
          snap.canvasStrokes,
          snap.canvasTexts,
          snap.canvasStamps,
          snap.canvasShowInitialArt,
          240,
          128
        )
        val miniMapBmp = IkimizWidgetArtwork.drawMiniMap(
          snap.meLat,
          snap.meLng,
          snap.partnerLat,
          snap.partnerLng,
          snap.myName,
          snap.partnerName,
          snap.shortDistance,
          snap.isUnder100m,
          snap.bothLocationsReady,
          520,
          190
        )
        for (widgetId in ids4x2) {
          val views = RemoteViews(context.packageName, R.layout.widget_ikimiz_4x2)
          views.setTextViewText(R.id.w4_distance, snap.distanceLabel)
          views.setTextViewText(R.id.w4_badge, snap.badgeLabel)
          views.setTextViewText(R.id.w4_partner_name, snap.partnerName)
          views.setTextViewText(R.id.w4_activity, snap.partnerActivity)
          views.setTextViewText(R.id.w4_btn_heart, heartLabelLong)
          views.setTextViewText(R.id.w4_canvas_author, snap.drawingAuthor)
          views.setImageViewBitmap(R.id.w4_avatar_img, heroBmp)
          views.setImageViewBitmap(R.id.w4_canvas_preview, miniCanvasBmp)
          views.setImageViewBitmap(R.id.w4_map_preview, miniMapBmp)

          views.setOnClickPendingIntent(R.id.w4_root, openHomePi)
          views.setOnClickPendingIntent(R.id.w4_top_bar, openMapPi)
          views.setOnClickPendingIntent(R.id.w4_btn_refresh, refreshPi)
          views.setOnClickPendingIntent(R.id.w4_partner_panel, openHomePi)
          views.setOnClickPendingIntent(R.id.w4_btn_heart, heartPi)
          views.setOnClickPendingIntent(R.id.w4_canvas_panel, openCanvasPi)
          views.setOnClickPendingIntent(R.id.w4_map_panel, openMapPi)
          views.setOnClickPendingIntent(R.id.w4_btn_nudge, nudgePi)
          views.setOnClickPendingIntent(R.id.w4_btn_map, openMapPi)
          manager.updateAppWidget(widgetId, views)
        }
      }

      val idsMood = manager.getAppWidgetIds(
        ComponentName(context, IkimizWidgetMoodProvider::class.java)
      )
      if (idsMood.isNotEmpty()) {
        val moodBmp = IkimizWidgetArtwork.drawMoodEmoji3D(snap.partnerMoodEmoji, 160)
        for (widgetId in idsMood) {
          val views = RemoteViews(context.packageName, R.layout.widget_ikimiz_mood)
          views.setImageViewBitmap(R.id.wm_emoji_img, moodBmp)
          views.setTextViewText(R.id.wm_partner_name, snap.partnerName)
          views.setOnClickPendingIntent(R.id.wm_root, openHomePi)
          manager.updateAppWidget(widgetId, views)
        }
      }

      val ids2x2 = manager.getAppWidgetIds(
        ComponentName(context, IkimizWidget2x2Provider::class.java)
      )
      if (ids2x2.isNotEmpty()) {
        val moodSmallBmp = IkimizWidgetArtwork.drawMoodEmoji3D(snap.partnerMoodEmoji, 112)
        for (widgetId in ids2x2) {
          val views = RemoteViews(context.packageName, R.layout.widget_ikimiz_2x2)
          views.setTextViewText(R.id.w2_distance, snap.shortDistance)
          views.setTextViewText(R.id.w2_badge, snap.badgeLabel)
          views.setTextViewText(R.id.w2_partner_name, snap.partnerName)
          views.setTextViewText(R.id.w2_activity, snap.partnerActivity)
          views.setTextViewText(R.id.w2_btn_heart, heartLabelShort)
          views.setImageViewBitmap(R.id.w2_emoji_img, moodSmallBmp)

          views.setOnClickPendingIntent(R.id.w2_root, openHomePi)
          views.setOnClickPendingIntent(R.id.w2_top_bar, openMapPi)
          views.setOnClickPendingIntent(R.id.w2_btn_heart, heartPi)
          views.setOnClickPendingIntent(R.id.w2_btn_nudge, nudgePi)
          manager.updateAppWidget(widgetId, views)
        }
      }

      val idsCanvas = manager.getAppWidgetIds(
        ComponentName(context, IkimizWidgetCanvasProvider::class.java)
      )
      if (idsCanvas.isNotEmpty()) {
        val canvasBmp = IkimizWidgetArtwork.drawMiniCanvas(
          snap.canvasStrokes,
          snap.canvasTexts,
          snap.canvasStamps,
          snap.canvasShowInitialArt,
          260,
          190
        )
        for (widgetId in idsCanvas) {
          val views = RemoteViews(context.packageName, R.layout.widget_ikimiz_canvas)
          views.setTextViewText(R.id.wc_author, snap.drawingAuthor)
          views.setImageViewBitmap(R.id.wc_canvas_img, canvasBmp)

          views.setOnClickPendingIntent(R.id.wc_root, openCanvasPi)
          views.setOnClickPendingIntent(R.id.wc_btn_draw, openCanvasPi)
          views.setOnClickPendingIntent(R.id.wc_btn_nudge, nudgePi)
          manager.updateAppWidget(widgetId, views)
        }
      }

      if (ids4x2.isNotEmpty() || idsMood.isNotEmpty() || ids2x2.isNotEmpty() || idsCanvas.isNotEmpty()) {
        IkimizWidgetRemoteSync.schedulePeriodicSync(context)
      }
    } catch (_: Throwable) {
    }
  }
}
`,
  'IkimizWidget4x2Provider.kt': `package ${PACKAGE_NAME}.widget

import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.content.Intent
import android.os.Bundle

class IkimizWidget4x2Provider : AppWidgetProvider() {
  override fun onUpdate(context: Context, appWidgetManager: AppWidgetManager, appWidgetIds: IntArray) {
    super.onUpdate(context, appWidgetManager, appWidgetIds)
    IkimizWidgetUpdater.updateAll(context)
    IkimizWidgetRemoteSync.syncFromSupabaseAsync(context, goAsync())
  }

  override fun onAppWidgetOptionsChanged(context: Context, appWidgetManager: AppWidgetManager, appWidgetId: Int, newOptions: Bundle) {
    super.onAppWidgetOptionsChanged(context, appWidgetManager, appWidgetId, newOptions)
    IkimizWidgetUpdater.updateAll(context)
  }

  override fun onReceive(context: Context, intent: Intent) {
    super.onReceive(context, intent)
    if (
      intent.action == Intent.ACTION_BOOT_COMPLETED ||
      intent.action == Intent.ACTION_MY_PACKAGE_REPLACED ||
      intent.action == IkimizWidgetRemoteSync.ACTION_REFRESH_NOW
    ) {
      IkimizWidgetUpdater.updateAll(context)
      IkimizWidgetRemoteSync.syncFromSupabaseAsync(context, goAsync())
    }
  }
}
`,
  'IkimizWidgetMoodProvider.kt': `package ${PACKAGE_NAME}.widget

import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.content.Intent
import android.os.Bundle

class IkimizWidgetMoodProvider : AppWidgetProvider() {
  override fun onUpdate(context: Context, appWidgetManager: AppWidgetManager, appWidgetIds: IntArray) {
    super.onUpdate(context, appWidgetManager, appWidgetIds)
    IkimizWidgetUpdater.updateAll(context)
    IkimizWidgetRemoteSync.syncFromSupabaseAsync(context, goAsync())
  }

  override fun onAppWidgetOptionsChanged(context: Context, appWidgetManager: AppWidgetManager, appWidgetId: Int, newOptions: Bundle) {
    super.onAppWidgetOptionsChanged(context, appWidgetManager, appWidgetId, newOptions)
    IkimizWidgetUpdater.updateAll(context)
  }

  override fun onReceive(context: Context, intent: Intent) {
    super.onReceive(context, intent)
    if (
      intent.action == Intent.ACTION_BOOT_COMPLETED ||
      intent.action == Intent.ACTION_MY_PACKAGE_REPLACED ||
      intent.action == IkimizWidgetRemoteSync.ACTION_REFRESH_NOW
    ) {
      IkimizWidgetUpdater.updateAll(context)
      IkimizWidgetRemoteSync.syncFromSupabaseAsync(context, goAsync())
    }
  }
}
`,
  'IkimizWidget2x2Provider.kt': `package ${PACKAGE_NAME}.widget

import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.content.Intent
import android.os.Bundle

class IkimizWidget2x2Provider : AppWidgetProvider() {
  override fun onUpdate(context: Context, appWidgetManager: AppWidgetManager, appWidgetIds: IntArray) {
    super.onUpdate(context, appWidgetManager, appWidgetIds)
    IkimizWidgetUpdater.updateAll(context)
    IkimizWidgetRemoteSync.syncFromSupabaseAsync(context, goAsync())
  }

  override fun onAppWidgetOptionsChanged(context: Context, appWidgetManager: AppWidgetManager, appWidgetId: Int, newOptions: Bundle) {
    super.onAppWidgetOptionsChanged(context, appWidgetManager, appWidgetId, newOptions)
    IkimizWidgetUpdater.updateAll(context)
  }

  override fun onReceive(context: Context, intent: Intent) {
    super.onReceive(context, intent)
    if (
      intent.action == Intent.ACTION_BOOT_COMPLETED ||
      intent.action == Intent.ACTION_MY_PACKAGE_REPLACED ||
      intent.action == IkimizWidgetRemoteSync.ACTION_REFRESH_NOW
    ) {
      IkimizWidgetUpdater.updateAll(context)
      IkimizWidgetRemoteSync.syncFromSupabaseAsync(context, goAsync())
    }
  }
}
`,
  'IkimizWidgetCanvasProvider.kt': `package ${PACKAGE_NAME}.widget

import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.content.Intent
import android.os.Bundle

class IkimizWidgetCanvasProvider : AppWidgetProvider() {
  override fun onUpdate(context: Context, appWidgetManager: AppWidgetManager, appWidgetIds: IntArray) {
    super.onUpdate(context, appWidgetManager, appWidgetIds)
    IkimizWidgetUpdater.updateAll(context)
    IkimizWidgetRemoteSync.syncFromSupabaseAsync(context, goAsync())
  }

  override fun onAppWidgetOptionsChanged(context: Context, appWidgetManager: AppWidgetManager, appWidgetId: Int, newOptions: Bundle) {
    super.onAppWidgetOptionsChanged(context, appWidgetManager, appWidgetId, newOptions)
    IkimizWidgetUpdater.updateAll(context)
  }

  override fun onReceive(context: Context, intent: Intent) {
    super.onReceive(context, intent)
    if (
      intent.action == Intent.ACTION_BOOT_COMPLETED ||
      intent.action == Intent.ACTION_MY_PACKAGE_REPLACED ||
      intent.action == IkimizWidgetRemoteSync.ACTION_REFRESH_NOW
    ) {
      IkimizWidgetUpdater.updateAll(context)
      IkimizWidgetRemoteSync.syncFromSupabaseAsync(context, goAsync())
    }
  }
}
`,
  'IkimizWidgetBridgeModule.kt': `package ${PACKAGE_NAME}.widget

import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod

class IkimizWidgetBridgeModule(reactContext: ReactApplicationContext) :
  ReactContextBaseJavaModule(reactContext) {
  override fun getName(): String = "IkimizWidgetBridge"

  @ReactMethod
  fun refreshWidgets() {
    IkimizWidgetUpdater.updateAll(reactApplicationContext.applicationContext)
  }
}
`,
  'IkimizWidgetPackage.kt': `package ${PACKAGE_NAME}.widget

import com.facebook.react.ReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.uimanager.ViewManager

class IkimizWidgetPackage : ReactPackage {
  override fun createNativeModules(reactContext: ReactApplicationContext): List<NativeModule> {
    return listOf(IkimizWidgetBridgeModule(reactContext))
  }

  override fun createViewManagers(
    reactContext: ReactApplicationContext
  ): List<ViewManager<*, *>> = emptyList()
}
`,
};

function buildReceiverNode(className, labelRes, infoRes) {
  return {
    $: {
      'android:name': className,
      'android:exported': 'true',
      'android:label': labelRes,
    },
    'intent-filter': [
      {
        action: [
          { $: { 'android:name': 'android.appwidget.action.APPWIDGET_UPDATE' } },
          { $: { 'android:name': 'android.intent.action.BOOT_COMPLETED' } },
          { $: { 'android:name': 'android.intent.action.MY_PACKAGE_REPLACED' } },
          { $: { 'android:name': ACTION_REFRESH_NOW } },
        ],
      },
    ],
    'meta-data': [
      {
        $: {
          'android:name': 'android.appwidget.provider',
          'android:resource': infoRes,
        },
      },
    ],
  };
}

function writeFileGroup(baseDir, files) {
  fs.mkdirSync(baseDir, { recursive: true });
  for (const [name, content] of Object.entries(files)) {
    fs.writeFileSync(path.join(baseDir, name), content, 'utf8');
  }
}

function copyWidgetPreviewPngs(projectRoot, resRoot) {
  const nodpiDir = path.join(resRoot, 'drawable-nodpi');
  fs.mkdirSync(nodpiDir, { recursive: true });
  const mappings = [
    ['preview_4x2.png', 'ikimiz_widget_preview_4x2.png'],
    ['preview_mood.png', 'ikimiz_widget_preview_mood.png'],
    ['preview_2x2.png', 'ikimiz_widget_preview_2x2.png'],
    ['preview_canvas.png', 'ikimiz_widget_preview_canvas.png'],
  ];
  for (const [srcName, dstName] of mappings) {
    const srcPath = path.join(projectRoot, 'assets', 'widget', srcName);
    if (fs.existsSync(srcPath)) {
      fs.copyFileSync(srcPath, path.join(nodpiDir, dstName));
    }
  }
}

function withIkimizWidget(config) {
  config = withStringsXml(config, (cfg) => {
    cfg.modResults = AndroidConfig.Strings.setStringItem(
      [
        {
          $: { name: 'ikimiz_widget_4x2_label', translatable: 'false' },
          _: 'İkimiz · Canlı Harita Kartı (4×4)',
        },
        {
          $: { name: 'ikimiz_widget_4x2_desc', translatable: 'false' },
          _: 'Avatar, 3D duygu emojisi, günlük kalp, ortak tuval ve geniş canlı harita',
        },
        {
          $: { name: 'ikimiz_widget_mood_label', translatable: 'false' },
          _: 'İkimiz · 3D Duygu Emojisi (1×1)',
        },
        {
          $: { name: 'ikimiz_widget_mood_desc', translatable: 'false' },
          _: 'Partnerinin anlık 3D ruh hali emojisi (tek karelik mini widget)',
        },
        {
          $: { name: 'ikimiz_widget_2x2_label', translatable: 'false' },
          _: 'İkimiz · Duygu & Kalp (2×2)',
        },
        {
          $: { name: 'ikimiz_widget_2x2_desc', translatable: 'false' },
          _: 'Mesafe, 3D duygu durumu, günlük kalp ve tek tıkla dürt butonu',
        },
        {
          $: { name: 'ikimiz_widget_canvas_label', translatable: 'false' },
          _: 'İkimiz · Ortak Not (2×2)',
        },
        {
          $: { name: 'ikimiz_widget_canvas_desc', translatable: 'false' },
          _: 'Birlikte çizdiğiniz son notun canlı küçük önizlemesi',
        },
      ],
      cfg.modResults
    );
    return cfg;
  });

  config = withAndroidManifest(config, (cfg) => {
    const mainApplication = AndroidConfig.Manifest.getMainApplicationOrThrow(
      cfg.modResults
    );
    const existing = Array.isArray(mainApplication.receiver)
      ? mainApplication.receiver
      : [];
    const managedNames = new Set([
      WIDGET_4X2_CLASS,
      WIDGET_MOOD_CLASS,
      WIDGET_2X2_CLASS,
      WIDGET_CANVAS_CLASS,
    ]);
    const filtered = existing.filter(
      (r) => !managedNames.has(r?.$?.['android:name'])
    );
    filtered.push(
      buildReceiverNode(
        WIDGET_4X2_CLASS,
        '@string/ikimiz_widget_4x2_label',
        '@xml/ikimiz_widget_4x2_info'
      ),
      buildReceiverNode(
        WIDGET_MOOD_CLASS,
        '@string/ikimiz_widget_mood_label',
        '@xml/ikimiz_widget_mood_info'
      ),
      buildReceiverNode(
        WIDGET_2X2_CLASS,
        '@string/ikimiz_widget_2x2_label',
        '@xml/ikimiz_widget_2x2_info'
      ),
      buildReceiverNode(
        WIDGET_CANVAS_CLASS,
        '@string/ikimiz_widget_canvas_label',
        '@xml/ikimiz_widget_canvas_info'
      )
    );
    mainApplication.receiver = filtered;
    return cfg;
  });

  config = withDangerousMod(config, [
    'android',
    async (cfg) => {
      const projectRoot = cfg.modRequest.projectRoot;
      const androidRoot = cfg.modRequest.platformProjectRoot;
      const resRoot = path.join(androidRoot, 'app', 'src', 'main', 'res');
      const javaWidgetDir = path.join(
        androidRoot,
        'app',
        'src',
        'main',
        'java',
        ...PACKAGE_NAME.split('.'),
        'widget'
      );

      writeFileGroup(path.join(resRoot, 'drawable'), DRAWABLES);
      copyWidgetPreviewPngs(projectRoot, resRoot);
      writeFileGroup(path.join(resRoot, 'layout'), LAYOUTS);
      writeFileGroup(path.join(resRoot, 'xml'), WIDGET_INFOS);
      writeFileGroup(path.join(resRoot, 'xml-v31'), WIDGET_INFOS_V31);
      writeFileGroup(javaWidgetDir, KOTLIN_FILES);

      return cfg;
    },
  ]);

  config = withMainApplication(config, (cfg) => {
    let contents = cfg.modResults.contents;
    if (!contents.includes('IkimizWidgetPackage')) {
      const importStmt = `import ${PACKAGE_NAME}.widget.IkimizWidgetPackage`;
      if (contents.includes('import ')) {
        contents = contents.replace(/(package[^\n]+\n)/, `$1${importStmt}\n`);
      }
      if (/PackageList\(this\)\.packages\.apply\s*\{/.test(contents)) {
        contents = contents.replace(
          /(PackageList\(this\)\.packages\.apply\s*\{)/,
          `$1\n              add(IkimizWidgetPackage())`
        );
      } else if (/packages\.add\(/.test(contents)) {
        contents = contents.replace(
          /(val packages = PackageList\(this\)\.packages)/,
          `$1\n          packages.add(IkimizWidgetPackage())`
        );
      }
      cfg.modResults.contents = contents;
    }
    return cfg;
  });

  config = withMainActivity(config, (cfg) => {
    let contents = cfg.modResults.contents;
    const callStmt = `${PACKAGE_NAME}.widget.IkimizWidgetUpdater.updateAll(applicationContext)`;
    if (!contents.includes('IkimizWidgetUpdater.updateAll')) {
      if (contents.includes('override fun onPause()')) {
        contents = contents.replace(
          /override fun onPause\(\)\s*\{\s*super\.onPause\(\)/,
          `override fun onPause() {\n    super.onPause()\n    ${callStmt}`
        );
      } else {
        const lastBraceIdx = contents.lastIndexOf('}');
        if (lastBraceIdx !== -1) {
          contents =
            contents.slice(0, lastBraceIdx) +
            `\n  override fun onPause() {\n    super.onPause()\n    ${callStmt}\n  }\n\n  override fun onStop() {\n    super.onStop()\n    ${callStmt}\n  }\n` +
            contents.slice(lastBraceIdx);
        }
      }
      cfg.modResults.contents = contents;
    }
    return cfg;
  });

  return config;
}

module.exports = withIkimizWidget;
