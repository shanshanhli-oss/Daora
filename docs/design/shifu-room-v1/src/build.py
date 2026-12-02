# -*- coding: utf-8 -*-
import sys
from common import page
import frames_room as R
from shoot import run
F = []
def add(name, w, body, h=None, cls=''):
    F.append((name, page(name, w, body, h, cls), w, h))
add('room-desktop-client-1440', 1440, R.room_desktop('client'), 900)
add('room-desktop-shifu-1440', 1440, R.room_desktop('shifu'), 900)
add('room-mobile-client-390', 390, R.m_room('client'), 844)
add('room-mobile-shifu-390', 390, R.m_room('shifu'), 844)
import frames_flow as FL
add('hub-client-1440', 1440, FL.hub_client())
add('hub-client-390', 390, FL.m_hub_client(), cls='')
add('hub-shifu-1440', 1440, FL.hub_shifu())
add('hub-shifu-390', 390, FL.m_hub_shifu())
for st, nm in [('testing', 'precall-1-testing'), ('ready', 'precall-2-ready-billing'), ('failed', 'precall-3-failed')]:
    add(nm + '-1440', 1440, FL.precall(st), 900)
    add(nm + '-390', 390, FL.m_precall(st))
import frames_more as M
add('translation-toggle-1440', 1440, M.translation_board())
add('translation-mine-390', 390, M.m_chat('mine'), 844)
add('translation-both-390', 390, M.m_chat('both'), 844)
add('media-switcher-1440', 1440, M.media_board())
add('annotation-sync-1440', 1440, M.annotate_board())
add('feedback-1-form-1440', 1440, M.feedback_desktop(), 900)
add('feedback-1-form-390', 390, M.m_feedback())
add('feedback-2-statuses-1440', 1440, M.feedback_statuses())
add('report-1-form-shifu-1440', 1440, M.report_desktop(), 900)
add('report-1-form-shifu-390', 390, M.m_report())
add('report-2-statuses-1440', 1440, M.report_statuses())
add('report-3-user-notice-390', 390, M.m_user_notice())
add('consent-settings-1440', 1440, M.consent_settings())
add('consent-settings-390', 390, M.m_consent())
only = sys.argv[1:]
run([f for f in F if not only or any(o in f[0] for o in only)])
