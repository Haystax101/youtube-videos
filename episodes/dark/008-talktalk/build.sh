#!/usr/bin/env bash
# Concatenate the page parts in src/ into talktalk.html (the render page).
cd "$(dirname "$0")/src" && cat a_head.html b_engine.js d_sets.js c_helpers.js e_office.js f_street.js g_hq.js h_house.js i_court.js m_bedroom.js n_server.js j_main.js x_post.js k_end.js > ../talktalk.html
