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
const WIDGET_2X2_CLASS = '.widget.IkimizWidget2x2Provider';
const WIDGET_CANVAS_CLASS = '.widget.IkimizWidgetCanvasProvider';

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
  </LinearLayout>

  <LinearLayout
    android:id="@+id/w4_hero_row"
    android:layout_width="match_parent"
    android:layout_height="wrap_content"
    android:layout_marginTop="5dp"
    android:gravity="center_vertical"
    android:orientation="horizontal">

    <ImageView
      android:id="@+id/w4_avatar_img"
      android:layout_width="72dp"
      android:layout_height="50dp"
      android:contentDescription="@null"
      android:scaleType="fitCenter" />

    <LinearLayout
      android:layout_width="0dp"
      android:layout_height="wrap_content"
      android:layout_marginStart="8dp"
      android:layout_weight="1"
      android:orientation="vertical">

      <TextView
        android:id="@+id/w4_status_kicker"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:ellipsize="end"
        android:fontFamily="sans-serif-medium"
        android:maxLines="1"
        android:text="Şu anki durum"
        android:textColor="#7D7261"
        android:textSize="9.5sp" />

      <TextView
        android:id="@+id/w4_partner_name"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_marginTop="1dp"
        android:ellipsize="end"
        android:fontFamily="sans-serif-medium"
        android:maxLines="1"
        android:text="Sevgilim · Ders çalışıyor"
        android:textColor="#182538"
        android:textSize="13sp"
        android:textStyle="bold" />

      <TextView
        android:id="@+id/w4_feeling"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:layout_marginTop="3dp"
        android:background="@drawable/ikimiz_widget_honey_pill"
        android:ellipsize="end"
        android:fontFamily="sans-serif-medium"
        android:maxLines="1"
        android:paddingStart="7dp"
        android:paddingTop="2dp"
        android:paddingEnd="7dp"
        android:paddingBottom="2dp"
        android:text="Seni özledi"
        android:textColor="#7A5714"
        android:textSize="10sp" />
    </LinearLayout>
  </LinearLayout>

  <FrameLayout
    android:layout_width="match_parent"
    android:layout_height="1dp"
    android:layout_marginTop="5dp"
    android:layout_marginBottom="5dp"
    android:background="#1A182538" />

  <LinearLayout
    android:id="@+id/w4_split_row"
    android:layout_width="match_parent"
    android:layout_height="0dp"
    android:layout_weight="1"
    android:orientation="horizontal">

    <LinearLayout
      android:id="@+id/w4_canvas_panel"
      android:layout_width="0dp"
      android:layout_height="match_parent"
      android:layout_weight="1.05"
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
          android:text="Ortak not"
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
          android:text="Tuval"
          android:textColor="#7A5714"
          android:textSize="9.5sp" />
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

    <LinearLayout
      android:id="@+id/w4_steps_panel"
      android:layout_width="0dp"
      android:layout_height="match_parent"
      android:layout_marginStart="6dp"
      android:layout_weight="0.95"
      android:background="@drawable/ikimiz_widget_panel_bg"
      android:gravity="center_vertical"
      android:orientation="vertical"
      android:padding="6dp">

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
          android:text="Adımlar"
          android:textColor="#182538"
          android:textSize="10.5sp"
          android:textStyle="bold" />

        <TextView
          android:id="@+id/w4_heart_status"
          android:layout_width="wrap_content"
          android:layout_height="wrap_content"
          android:fontFamily="sans-serif-medium"
          android:maxLines="1"
          android:text="♡ Kalp"
          android:textColor="#2B548A"
          android:textSize="9.5sp" />
      </LinearLayout>

      <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_marginTop="5dp"
        android:background="@drawable/ikimiz_widget_raised_pill"
        android:gravity="center_vertical"
        android:orientation="horizontal"
        android:paddingStart="6dp"
        android:paddingTop="3dp"
        android:paddingEnd="6dp"
        android:paddingBottom="3dp">

        <TextView
          android:id="@+id/w4_my_name"
          android:layout_width="0dp"
          android:layout_height="wrap_content"
          android:layout_weight="1"
          android:ellipsize="end"
          android:fontFamily="sans-serif"
          android:maxLines="1"
          android:text="Sen"
          android:textColor="#47586E"
          android:textSize="10sp" />

        <TextView
          android:id="@+id/w4_my_steps"
          android:layout_width="wrap_content"
          android:layout_height="wrap_content"
          android:fontFamily="monospace"
          android:maxLines="1"
          android:text="0"
          android:textColor="#182538"
          android:textSize="10.5sp"
          android:textStyle="bold" />
      </LinearLayout>

      <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_marginTop="4dp"
        android:background="@drawable/ikimiz_widget_honey_pill"
        android:gravity="center_vertical"
        android:orientation="horizontal"
        android:paddingStart="6dp"
        android:paddingTop="3dp"
        android:paddingEnd="6dp"
        android:paddingBottom="3dp">

        <TextView
          android:id="@+id/w4_partner_short"
          android:layout_width="0dp"
          android:layout_height="wrap_content"
          android:layout_weight="1"
          android:ellipsize="end"
          android:fontFamily="sans-serif"
          android:maxLines="1"
          android:text="Sevgilim"
          android:textColor="#7A5714"
          android:textSize="10sp" />

        <TextView
          android:id="@+id/w4_steps"
          android:layout_width="wrap_content"
          android:layout_height="wrap_content"
          android:fontFamily="monospace"
          android:maxLines="1"
          android:text="0"
          android:textColor="#7A5714"
          android:textSize="10.5sp"
          android:textStyle="bold" />
      </LinearLayout>
    </LinearLayout>
  </LinearLayout>

  <LinearLayout
    android:layout_width="match_parent"
    android:layout_height="wrap_content"
    android:layout_marginTop="5dp"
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
      android:id="@+id/w4_btn_canvas"
      android:layout_width="0dp"
      android:layout_height="32dp"
      android:layout_marginStart="7dp"
      android:layout_weight="1"
      android:background="@drawable/ikimiz_widget_btn_secondary"
      android:fontFamily="sans-serif-medium"
      android:gravity="center"
      android:maxLines="1"
      android:text="Son notu aç"
      android:textColor="#182538"
      android:textSize="11.5sp" />
  </LinearLayout>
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
    android:layout_height="wrap_content"
    android:layout_marginTop="6dp"
    android:gravity="center_vertical"
    android:orientation="horizontal">

    <ImageView
      android:id="@+id/w2_avatar_img"
      android:layout_width="38dp"
      android:layout_height="38dp"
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
        android:textSize="13sp"
        android:textStyle="bold" />

      <TextView
        android:id="@+id/w2_activity"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:ellipsize="end"
        android:fontFamily="sans-serif"
        android:maxLines="1"
        android:text="Aktif"
        android:textColor="#47586E"
        android:textSize="10.5sp" />
    </LinearLayout>
  </LinearLayout>

  <LinearLayout
    android:layout_width="match_parent"
    android:layout_height="0dp"
    android:layout_marginTop="6dp"
    android:layout_weight="1"
    android:background="@drawable/ikimiz_widget_panel_bg"
    android:gravity="center_vertical"
    android:orientation="vertical"
    android:padding="6dp">

    <TextView
      android:id="@+id/w2_my_steps"
      android:layout_width="match_parent"
      android:layout_height="wrap_content"
      android:ellipsize="end"
      android:fontFamily="monospace"
      android:maxLines="1"
      android:text="Sen · 0 adım"
      android:textColor="#47586E"
      android:textSize="10.5sp" />

    <TextView
      android:id="@+id/w2_steps"
      android:layout_width="match_parent"
      android:layout_height="wrap_content"
      android:layout_marginTop="2dp"
      android:ellipsize="end"
      android:fontFamily="monospace"
      android:maxLines="1"
      android:text="Sevgilim · 0 adım"
      android:textColor="#7A5714"
      android:textSize="10.5sp"
      android:textStyle="bold" />
  </LinearLayout>

  <TextView
    android:id="@+id/w2_btn_nudge"
    android:layout_width="match_parent"
    android:layout_height="29dp"
    android:layout_marginTop="6dp"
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
  android:minHeight="170dp"
  android:minResizeHeight="120dp"
  android:minResizeWidth="220dp"
  android:minWidth="250dp"
  android:previewImage="@drawable/ikimiz_widget_preview_4x2"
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
  android:minHeight="170dp"
  android:minResizeHeight="120dp"
  android:minResizeWidth="220dp"
  android:minWidth="250dp"
  android:previewImage="@drawable/ikimiz_widget_preview_4x2"
  android:previewLayout="@layout/widget_ikimiz_4x2"
  android:resizeMode="horizontal|vertical"
  android:targetCellHeight="3"
  android:targetCellWidth="4"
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
import android.graphics.Paint
import android.graphics.Path
import android.graphics.RectF
import org.json.JSONArray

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
      // Voluminous back curly cascade behind shoulders/face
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
      // Side & inner bukle accents
      canvas.drawArc(
        RectF(cx - rx * 0.85f, cy - ry * 0.85f, cx - rx * 0.1f, cy - ry * 0.15f),
        190f,
        150f,
        false,
        darkCurl
      )
      canvas.drawArc(
        RectF(cx + rx * 0.1f, cy - ry * 0.85f, cx + rx * 0.85f, cy - ry * 0.15f),
        200f,
        150f,
        false,
        darkCurl
      )
    } else {
      // Dense puffy crown of curls ("bukle bukle")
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
        195f,
        170f,
        false,
        darkCurl
      )
      canvas.drawArc(
        RectF(cx + rx * 0.05f, cy - ry * 0.88f, cx + rx * 0.62f, cy - ry * 0.35f),
        185f,
        175f,
        false,
        darkCurl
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

    // Frame circle fill + clip BEFORE back hair so curls never bleed outside
    canvas.drawCircle(cx, cy, radius, fillPaint(Color.parseColor("#FAF6EC")))

    val headCx = cx
    val headCy = cy - radius * 0.08f
    val headR = radius * 0.42f

    canvas.save()
    val clipPath = Path().apply { addCircle(cx, cy, radius - 1.5f, Path.Direction.CW) }
    canvas.clipPath(clipPath)

    // Back hair layer
    if (isFemale) {
      if (spec.hairStyle == "curly") {
        drawHairCurlRing(canvas, headCx, headCy, headR * 0.95f, headR * 0.95f, hairColor, outlineColor, true)
      } else if (spec.hairStyle == "bun") {
        canvas.drawCircle(headCx, headCy - headR * 1.12f, headR * 0.46f, fillPaint(hairColor))
        canvas.drawCircle(headCx, headCy - headR * 1.12f, headR * 0.46f, strokePaint(outlineColor, 1.3f))
      } else {
        val backRect = RectF(
          headCx - headR * 1.08f,
          headCy - headR * 0.82f,
          headCx + headR * 1.08f,
          cy + radius * 0.86f
        )
        canvas.drawRoundRect(backRect, headR * 0.65f, headR * 0.65f, fillPaint(hairColor))
        canvas.drawRoundRect(backRect, headR * 0.65f, headR * 0.65f, strokePaint(outlineColor, 1.3f))
      }
    } else if (spec.hairStyle == "curly") {
      drawHairCurlRing(canvas, headCx, headCy, headR * 0.96f, headR * 0.96f, hairColor, outlineColor, false)
    }

    // Shoulders
    val shoulderRect = RectF(
      cx - radius * 0.68f,
      cy + radius * 0.34f,
      cx + radius * 0.68f,
      cy + radius * 1.06f
    )
    canvas.drawRoundRect(shoulderRect, radius * 0.42f, radius * 0.42f, fillPaint(shirtColor))
    canvas.drawRoundRect(shoulderRect, radius * 0.42f, radius * 0.42f, strokePaint(outlineColor, 1.4f))

    // Neck + Head
    canvas.drawRect(
      cx - headR * 0.28f,
      headCy + headR * 0.68f,
      cx + headR * 0.28f,
      cy + radius * 0.45f,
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

    // Blush & eyes & smile
    val blushPaint = fillPaint(Color.argb(95, 232, 154, 145))
    canvas.drawCircle(headCx - headR * 0.45f, headCy + headR * 0.26f, headR * 0.16f, blushPaint)
    canvas.drawCircle(headCx + headR * 0.45f, headCy + headR * 0.26f, headR * 0.16f, blushPaint)

    val eyePaint = strokePaint(outlineColor, 1.9f)
    canvas.drawArc(
      RectF(headCx - headR * 0.48f, headCy - headR * 0.08f, headCx - headR * 0.12f, headCy + headR * 0.16f),
      195f,
      150f,
      false,
      eyePaint
    )
    canvas.drawArc(
      RectF(headCx + headR * 0.12f, headCy - headR * 0.08f, headCx + headR * 0.48f, headCy + headR * 0.16f),
      195f,
      150f,
      false,
      eyePaint
    )
    canvas.drawArc(
      RectF(headCx - headR * 0.24f, headCy + headR * 0.36f, headCx + headR * 0.24f, headCy + headR * 0.62f),
      15f,
      150f,
      false,
      strokePaint(Color.parseColor("#8A4E3F"), 1.6f)
    )

    // Front hair cap (curly bangs or sleek fringe)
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
      val capArc = strokePaint(outlineColor, 1.2f)
      canvas.drawArc(
        RectF(headCx - headR * 0.92f, headCy - headR * 1.12f, headCx + headR * 0.92f, headCy - headR * 0.16f),
        190f,
        160f,
        false,
        capArc
      )
    } else {
      val frontPath = Path().apply {
        addArc(
          RectF(headCx - headR * 0.94f, headCy - headR * 1.08f, headCx + headR * 0.94f, headCy - headR * 0.15f),
          180f,
          180f
        )
        close()
      }
      canvas.drawPath(frontPath, fillPaint(hairColor))
      canvas.drawPath(frontPath, strokePaint(outlineColor, 1.2f))
    }

    // Glasses
    if (spec.glasses == "round" || spec.glasses == "square") {
      val framePaint = strokePaint(Color.parseColor("#243247"), 1.6f)
      if (spec.glasses == "round") {
        canvas.drawCircle(headCx - headR * 0.32f, headCy + headR * 0.04f, headR * 0.26f, framePaint)
        canvas.drawCircle(headCx + headR * 0.32f, headCy + headR * 0.04f, headR * 0.26f, framePaint)
      } else {
        canvas.drawRoundRect(
          RectF(headCx - headR * 0.56f, headCy - headR * 0.16f, headCx - headR * 0.08f, headCy + headR * 0.22f),
          3f,
          3f,
          framePaint
        )
        canvas.drawRoundRect(
          RectF(headCx + headR * 0.08f, headCy - headR * 0.16f, headCx + headR * 0.56f, headCy + headR * 0.22f),
          3f,
          3f,
          framePaint
        )
      }
      canvas.drawLine(
        headCx - headR * 0.08f,
        headCy + headR * 0.02f,
        headCx + headR * 0.08f,
        headCy + headR * 0.02f,
        framePaint
      )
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
      if (filled) fillPaint(color) else strokePaint(color, (size * 0.18f).coerceAtLeast(2.4f))
    )
  }

  fun drawAvatarArtwork(
    partner: AvatarSpec,
    me: AvatarSpec,
    isUnder100m: Boolean,
    widthPx: Int = 220,
    heightPx: Int = 154
  ): Bitmap {
    val bmp = Bitmap.createBitmap(widthPx, heightPx, Bitmap.Config.ARGB_8888)
    val canvas = Canvas(bmp)

    if (isUnder100m) {
      // Tip 1 CoupleHug (<100m): leaning toward each other + glowing hearts
      val r = heightPx * 0.38f
      drawPerson(canvas, widthPx * 0.32f, heightPx * 0.56f, r, partner)
      drawPerson(canvas, widthPx * 0.68f, heightPx * 0.56f, r, me)
      drawHeartShape(canvas, widthPx * 0.50f, heightPx * 0.20f, 15f, Color.parseColor("#C9932E"), true)
      drawHeartShape(canvas, widthPx * 0.50f, heightPx * 0.20f, 15f, Color.parseColor("#FAF7F0"), false)
    } else {
      // İlk Tasarım hero: Partner Tip 1 avatar + overlapping mini me badge on bottom-left
      drawPerson(canvas, widthPx * 0.56f, heightPx * 0.49f, heightPx * 0.46f, partner)
      val miniR = heightPx * 0.22f
      val miniCx = widthPx * 0.22f
      val miniCy = heightPx * 0.74f
      canvas.drawCircle(miniCx, miniCy, miniR + 3f, fillPaint(Color.parseColor("#FAF7F0")))
      drawPerson(canvas, miniCx, miniCy, miniR, me)
    }

    return bmp
  }

  fun drawSingleAvatarArtwork(spec: AvatarSpec, sizePx: Int = 112): Bitmap {
    val bmp = Bitmap.createBitmap(sizePx, sizePx, Bitmap.Config.ARGB_8888)
    val canvas = Canvas(bmp)
    drawPerson(canvas, sizePx * 0.5f, sizePx * 0.5f, sizePx * 0.47f, spec)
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
        "C" -> path.cubicTo(
          nextF() * sx,
          nextF() * sy,
          nextF() * sx,
          nextF() * sy,
          nextF() * sx,
          nextF() * sy
        )
        else -> i++
      }
    }
    return path
  }

  fun drawMiniCanvas(
    strokesJson: JSONArray?,
    textsJson: JSONArray?,
    showInitialArt: Boolean,
    widthPx: Int = 240,
    heightPx: Int = 128
  ): Bitmap {
    val bmp = Bitmap.createBitmap(widthPx, heightPx, Bitmap.Config.ARGB_8888)
    val canvas = Canvas(bmp)
    val bgRect = RectF(0f, 0f, widthPx.toFloat(), heightPx.toFloat())
    canvas.drawRoundRect(bgRect, 14f, 14f, fillPaint(Color.parseColor("#FAF6EC")))

    // Notebook dots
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
        val p = parsePath(d, sx, sy)
        canvas.drawPath(p, strokePaint(color, w))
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
          textSize = 15f
          isFakeBoldText = true
        }
        canvas.drawText(text, tx, ty, txtPaint)
      }
    }

    return bmp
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
    val partnerStepsFormatted: String,
    val myStepsFormatted: String,
    val distanceLabel: String,
    val shortDistance: String,
    val badgeLabel: String,
    val drawingAuthor: String,
    val isUnder100m: Boolean,
    val partnerPressedToday: Boolean,
    val mePressedToday: Boolean,
    val partnerAvatar: IkimizWidgetArtwork.AvatarSpec,
    val myAvatar: IkimizWidgetArtwork.AvatarSpec,
    val canvasShowInitialArt: Boolean,
    val canvasStrokes: JSONArray?,
    val canvasTexts: JSONArray?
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
          partnerActivity = obj.optString("partnerActivity", "Ders çalışıyor").ifBlank { "Ders çalışıyor" },
          partnerFeeling = obj.optString("partnerFeeling", "Seni özledi").ifBlank { "Seni özledi" },
          partnerStepsFormatted = obj.optString("partnerStepsFormatted", "0").ifBlank { "0" },
          myStepsFormatted = obj.optString("myStepsFormatted", "0").ifBlank { "0" },
          distanceLabel = obj.optString("distanceLabel", "İkimiz · Bağlı").ifBlank { "İkimiz · Bağlı" },
          shortDistance = obj.optString("shortDistance", "Bağlı").ifBlank { "Bağlı" },
          badgeLabel = obj.optString("badgeLabel", "1. gün").ifBlank { "1. gün" },
          drawingAuthor = obj.optString("drawingAuthor", "Ortak not").ifBlank { "Ortak not" },
          isUnder100m = obj.optBoolean("isUnder100m", false),
          partnerPressedToday = obj.optBoolean("partnerPressedToday", false),
          mePressedToday = obj.optBoolean("mePressedToday", false),
          partnerAvatar = parseAvatar(obj.optJSONObject("partnerAvatar"), "female"),
          myAvatar = parseAvatar(obj.optJSONObject("myAvatar"), "male"),
          canvasShowInitialArt = obj.optBoolean("canvasShowInitialArt", true),
          canvasStrokes = obj.optJSONArray("canvasStrokes"),
          canvasTexts = obj.optJSONArray("canvasTexts")
        )
      } catch (_: Throwable) {
      }
    }

    return Snapshot(
      partnerName = "Sevgilim",
      myName = "Sen",
      partnerActivity = "Bağlanmaya hazır",
      partnerFeeling = "Seni özledi",
      partnerStepsFormatted = "0",
      myStepsFormatted = "0",
      distanceLabel = "İkimiz · Bağlı",
      shortDistance = "Hazır",
      badgeLabel = "1. gün",
      drawingAuthor = "Ortak not",
      isUnder100m = false,
      partnerPressedToday = false,
      mePressedToday = false,
      partnerAvatar = IkimizWidgetArtwork.AvatarSpec(gender = "female"),
      myAvatar = IkimizWidgetArtwork.AvatarSpec(gender = "male"),
      canvasShowInitialArt = true,
      canvasStrokes = null,
      canvasTexts = null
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

  fun updateAll(context: Context) {
    try {
      val manager = AppWidgetManager.getInstance(context) ?: return
      val snap = loadSnapshot(context)

      val openHomePi = deepLinkPendingIntent(context, 4101, "ikimiz://open?tab=home")
      val openMapPi = deepLinkPendingIntent(context, 4102, "ikimiz://open?tab=map")
      val nudgePi = deepLinkPendingIntent(context, 4103, "ikimiz://nudge")
      val openCanvasPi = deepLinkPendingIntent(context, 4104, "ikimiz://open?tab=draw")

      val heartLabel = when {
        snap.mePressedToday && snap.partnerPressedToday -> "♥ 2/2"
        snap.mePressedToday || snap.partnerPressedToday -> "♡ 1/2"
        else -> "♡ Kalp"
      }

      val ids4x2 = manager.getAppWidgetIds(
        ComponentName(context, IkimizWidget4x2Provider::class.java)
      )
      if (ids4x2.isNotEmpty()) {
        val heroBmp = IkimizWidgetArtwork.drawAvatarArtwork(
          snap.partnerAvatar,
          snap.myAvatar,
          snap.isUnder100m
        )
        val miniCanvasBmp = IkimizWidgetArtwork.drawMiniCanvas(
          snap.canvasStrokes,
          snap.canvasTexts,
          snap.canvasShowInitialArt,
          240,
          128
        )
        for (widgetId in ids4x2) {
          val views = RemoteViews(context.packageName, R.layout.widget_ikimiz_4x2)
          views.setTextViewText(R.id.w4_distance, snap.distanceLabel)
          views.setTextViewText(R.id.w4_badge, snap.badgeLabel)
          views.setTextViewText(
            R.id.w4_partner_name,
            "\${snap.partnerName} · \${snap.partnerActivity}"
          )
          views.setTextViewText(R.id.w4_feeling, snap.partnerFeeling)
          views.setTextViewText(R.id.w4_canvas_author, snap.drawingAuthor)
          views.setTextViewText(R.id.w4_heart_status, heartLabel)
          views.setTextViewText(R.id.w4_my_name, snap.myName)
          views.setTextViewText(R.id.w4_my_steps, snap.myStepsFormatted)
          views.setTextViewText(R.id.w4_partner_short, snap.partnerName)
          views.setTextViewText(R.id.w4_steps, snap.partnerStepsFormatted)
          views.setImageViewBitmap(R.id.w4_avatar_img, heroBmp)
          views.setImageViewBitmap(R.id.w4_canvas_preview, miniCanvasBmp)

          views.setOnClickPendingIntent(R.id.w4_root, openHomePi)
          views.setOnClickPendingIntent(R.id.w4_top_bar, openMapPi)
          views.setOnClickPendingIntent(R.id.w4_canvas_panel, openCanvasPi)
          views.setOnClickPendingIntent(R.id.w4_steps_panel, openHomePi)
          views.setOnClickPendingIntent(R.id.w4_btn_nudge, nudgePi)
          views.setOnClickPendingIntent(R.id.w4_btn_canvas, openCanvasPi)
          manager.updateAppWidget(widgetId, views)
        }
      }

      val ids2x2 = manager.getAppWidgetIds(
        ComponentName(context, IkimizWidget2x2Provider::class.java)
      )
      if (ids2x2.isNotEmpty()) {
        val smallAvatar = IkimizWidgetArtwork.drawSingleAvatarArtwork(snap.partnerAvatar, 112)
        for (widgetId in ids2x2) {
          val views = RemoteViews(context.packageName, R.layout.widget_ikimiz_2x2)
          views.setTextViewText(R.id.w2_distance, snap.shortDistance)
          views.setTextViewText(R.id.w2_badge, snap.badgeLabel)
          views.setTextViewText(R.id.w2_partner_name, snap.partnerName)
          views.setTextViewText(R.id.w2_activity, snap.partnerActivity)
          views.setTextViewText(R.id.w2_my_steps, "\${snap.myName} · \${snap.myStepsFormatted} adım")
          views.setTextViewText(R.id.w2_steps, "\${snap.partnerName} · \${snap.partnerStepsFormatted} adım")
          views.setImageViewBitmap(R.id.w2_avatar_img, smallAvatar)

          views.setOnClickPendingIntent(R.id.w2_root, openHomePi)
          views.setOnClickPendingIntent(R.id.w2_top_bar, openMapPi)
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
  override fun onUpdate(
    context: Context,
    appWidgetManager: AppWidgetManager,
    appWidgetIds: IntArray
  ) {
    super.onUpdate(context, appWidgetManager, appWidgetIds)
    IkimizWidgetUpdater.updateAll(context)
  }

  override fun onAppWidgetOptionsChanged(
    context: Context,
    appWidgetManager: AppWidgetManager,
    appWidgetId: Int,
    newOptions: Bundle
  ) {
    super.onAppWidgetOptionsChanged(context, appWidgetManager, appWidgetId, newOptions)
    IkimizWidgetUpdater.updateAll(context)
  }

  override fun onReceive(context: Context, intent: Intent) {
    super.onReceive(context, intent)
    if (
      intent.action == Intent.ACTION_BOOT_COMPLETED ||
      intent.action == Intent.ACTION_MY_PACKAGE_REPLACED
    ) {
      IkimizWidgetUpdater.updateAll(context)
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
  override fun onUpdate(
    context: Context,
    appWidgetManager: AppWidgetManager,
    appWidgetIds: IntArray
  ) {
    super.onUpdate(context, appWidgetManager, appWidgetIds)
    IkimizWidgetUpdater.updateAll(context)
  }

  override fun onAppWidgetOptionsChanged(
    context: Context,
    appWidgetManager: AppWidgetManager,
    appWidgetId: Int,
    newOptions: Bundle
  ) {
    super.onAppWidgetOptionsChanged(context, appWidgetManager, appWidgetId, newOptions)
    IkimizWidgetUpdater.updateAll(context)
  }

  override fun onReceive(context: Context, intent: Intent) {
    super.onReceive(context, intent)
    if (
      intent.action == Intent.ACTION_BOOT_COMPLETED ||
      intent.action == Intent.ACTION_MY_PACKAGE_REPLACED
    ) {
      IkimizWidgetUpdater.updateAll(context)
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
  override fun onUpdate(
    context: Context,
    appWidgetManager: AppWidgetManager,
    appWidgetIds: IntArray
  ) {
    super.onUpdate(context, appWidgetManager, appWidgetIds)
    IkimizWidgetUpdater.updateAll(context)
  }

  override fun onAppWidgetOptionsChanged(
    context: Context,
    appWidgetManager: AppWidgetManager,
    appWidgetId: Int,
    newOptions: Bundle
  ) {
    super.onAppWidgetOptionsChanged(context, appWidgetManager, appWidgetId, newOptions)
    IkimizWidgetUpdater.updateAll(context)
  }

  override fun onReceive(context: Context, intent: Intent) {
    super.onReceive(context, intent)
    if (
      intent.action == Intent.ACTION_BOOT_COMPLETED ||
      intent.action == Intent.ACTION_MY_PACKAGE_REPLACED
    ) {
      IkimizWidgetUpdater.updateAll(context)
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
          _: 'İkimiz · Çift Kartı (4×3)',
        },
        {
          $: { name: 'ikimiz_widget_4x2_desc', translatable: 'false' },
          _: 'Avatar, anlık durum, ortak not tuvali, çift adımları ve tek tıkla dürtme',
        },
        {
          $: { name: 'ikimiz_widget_2x2_label', translatable: 'false' },
          _: 'İkimiz · Adımlar & Yakınlık (2×2)',
        },
        {
          $: { name: 'ikimiz_widget_2x2_desc', translatable: 'false' },
          _: 'Mesafe, ikinizin adımları ve tek tıkla dürt butonu',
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
