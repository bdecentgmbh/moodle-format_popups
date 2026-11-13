// This file is part of Moodle - http://moodle.org/
//
// Moodle is free software: you can redistribute it and/or modify
// it under the terms of the GNU General Public License as published by
// the Free Software Foundation, either version 3 of the License, or
// (at your option) any later version.
//
// Moodle is distributed in the hope that it will be useful,
// but WITHOUT ANY WARRANTY; without even the implied warranty of
// MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
// GNU General Public License for more details.
//
// You should have received a copy of the GNU General Public License
// along with Moodle.  If not, see <http://www.gnu.org/licenses/>.

/**
 * Module to keep the avatar pages and picking avatars in the modal
 *
 * @module     format_popups/avatar
 * @copyright  2026 bdecent GmbH <https://bdecent.de>
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import config from 'core/config';
import Fragment from 'core/fragment';
import notification from 'core/notification';
import templates from 'core/templates';

// Sent by mod_avatar/avatar_assign after an avatar was picked or upgraded; versions without it reload the page.
const CHANGED = 'mod_avatar/avatar_assign:changed';

/**
 * Listen for avatar links and picked avatars in the modal
 */
export const init = () => {
    'use strict';
    const content = document.querySelector('#format_popups_activity_content');
    content.removeEventListener('click', handleClick);
    content.addEventListener('click', handleClick);
    content.removeEventListener(CHANGED, handleChange);
    content.addEventListener(CHANGED, handleChange);
};

/**
 * Load the avatars of the activity or the page of one avatar
 *
 * @param {HTMLElement} container Content of the activity
 * @param {int} avatarid Avatar id, 0 for the avatars of the activity
 * @param {string} message Confirmation of a picked or upgraded avatar to show at the top
 */
const load = (container, avatarid, message) => {
    'use strict';
    Fragment.loadFragment(
        'format_popups',
        'mod',
        container.dataset.contextid,
        {
            jsondata: JSON.stringify(new URLSearchParams({avatarid: avatarid}).toString()),
            modname: 'avatar'
        }
    ).then(function(html, js) {
        templates.replaceNodeContents('#format_popups_activity_content', html, js);
        const content = document.getElementById('format_popups_activity_content');
        if (message && content.querySelector('.format-popups-avatar')) {
            showMessage(content.querySelector('.format-popups-avatar'), message);
        }
        content.closest('.modal-body').scrollTop = 0;
        return;
    }).fail(notification.exception);
};

/**
 * Show a confirmation at the top of the activity
 *
 * The queued notification of the web service cannot be used: the fragment prints a page header first,
 * which fetches and drops it.
 *
 * @param {HTMLElement} container Content of the activity
 * @param {string} message Confirmation
 */
const showMessage = async(container, message) => {
    'use strict';
    try {
        const {html, js} = await templates.renderForPromise('core/notification_success', {
            message: message,
            closebutton: true
        });
        templates.prependNodeContents(container, html, js);
    } catch (e) {
        notification.exception(e);
    }
};

/**
 * Open the pages of the avatars and the link back to the activity in the modal
 *
 * @param {object} e event
 */
const handleClick = (e) => {
    'use strict';
    const anchor = e.target.closest('a[href]'),
        container = e.target.closest('.format-popups-avatar');
    if (!anchor || !container || !container.dataset.cmid) {
        return;
    }
    const url = new URL(anchor.href),
        path = url.origin + url.pathname;
    let avatarid;
    if (path === config.wwwroot + '/mod/avatar/view_avatar.php' && url.searchParams.get('cmid') === container.dataset.cmid) {
        avatarid = url.searchParams.get('avatarid');
    } else if (path === config.wwwroot + '/mod/avatar/view.php' && url.searchParams.get('id') === container.dataset.cmid) {
        avatarid = 0;
    } else {
        return;
    }
    e.preventDefault();
    e.stopPropagation();
    load(container, avatarid);
};

/**
 * Update the modal after an avatar was picked or upgraded instead of reloading the page
 *
 * @param {CustomEvent} e event
 */
const handleChange = (e) => {
    'use strict';
    const container = e.target.closest('.format-popups-avatar');
    if (container) {
        e.preventDefault();
        load(container, container.dataset.avatarid, e.detail.message);
    }
};
