; 安装器语言：沿用 electron-builder 的语言选择对话框（只列出本应用支持的 10 种语言）。
; 选中的语言同时决定安装向导的界面语言，并写入安装目录的 install-language.txt，桌宠首次启动时读取。
!ifndef BUILD_UNINSTALLER
!include "LogicLib.nsh"
Var LangChoice
Var KoFont

; 韩语：系统默认字体（MS Shell Dlg）没有谚文字形，每个安装页显示时把控件字体换成 Malgun Gothic
!define MUI_PAGE_CUSTOMFUNCTION_SHOW KoFixFonts

Function KoFixFonts
  ${If} $LANGUAGE != 1042
    Return
  ${EndIf}
  ${If} $KoFont == ""
    System::Call 'gdi32::CreateFont(i -12,i 0,i 0,i 0,i 400,i 0,i 0,i 0,i 1,i 0,i 0,i 0,i 0,t "Malgun Gothic")p.r0'
    StrCpy $KoFont $0
  ${EndIf}
  ; 两层：安装窗口的直接子窗口（页面、按钮）及其子控件（文字、单选框等）
  System::Call 'user32::GetWindow(p $HWNDPARENT,i 5)p.r1'
  ${While} $1 != 0
    System::Call 'user32::SendMessageW(p $1,i 48,p $KoFont,i 1)'
    System::Call 'user32::GetWindow(p $1,i 5)p.r2'
    ${While} $2 != 0
      System::Call 'user32::SendMessageW(p $2,i 48,p $KoFont,i 1)'
      System::Call 'user32::GetWindow(p $2,i 2)p.r2'
    ${EndWhile}
    System::Call 'user32::GetWindow(p $1,i 2)p.r1'
  ${EndWhile}
FunctionEnd

!macro customInstall
  StrCpy $LangChoice "en"
  ${If} $LANGUAGE == 2052
    StrCpy $LangChoice "zh-CN"
  ${ElseIf} $LANGUAGE == 1028
    StrCpy $LangChoice "zh-TW"
  ${ElseIf} $LANGUAGE == 1041
    StrCpy $LangChoice "ja"
  ${ElseIf} $LANGUAGE == 1042
    StrCpy $LangChoice "ko"
  ${ElseIf} $LANGUAGE == 3082
    StrCpy $LangChoice "es"
  ${ElseIf} $LANGUAGE == 1036
    StrCpy $LangChoice "fr"
  ${ElseIf} $LANGUAGE == 1031
    StrCpy $LangChoice "de"
  ${ElseIf} $LANGUAGE == 2070
    StrCpy $LangChoice "pt-PT"
  ${ElseIf} $LANGUAGE == 1046
    StrCpy $LangChoice "pt-BR"
  ${EndIf}
  FileOpen $1 "$INSTDIR\install-language.txt" w
  FileWrite $1 "$LangChoice"
  FileClose $1
!macroend
!endif
