<?php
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
 * Activity renderer Popups course format
 *
 * @package    format_popups
 * @copyright  2026 bdecent GmbH <https://bdecent.de>
 *             adapted from mod_avatar view.php and view_avatar.php
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

namespace format_popups\local;

defined('MOODLE_INTERNAL') || die();

use html_writer;
use moodle_url;

require_once($CFG->dirroot . '/mod/avatar/lib.php');

/**
 * Activity renderer Popups course format
 *
 * @copyright  2026 bdecent GmbH <https://bdecent.de>
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class mod_avatar extends mod_page {
    /**
     * Renders page contents: the avatars of the activity, or the page of one of them
     *
     * @return string page contents
     */
    public function render() {
        global $DB, $OUTPUT, $PAGE;

        // Versions of Avatar without activity::view_avatar() open the pages of the avatars as pages.
        $avatarpages = method_exists('\\mod_avatar\\activity', 'view_avatar');
        $avatarid = $avatarpages ? clean_param($this->data->avatarid ?? 0, PARAM_INT) : 0;

        if ($avatarid) {
            $avatar = \mod_avatar\activity::view_avatar($this->cm, $avatarid);
            $content = html_writer::link(
                new moodle_url('/mod/avatar/view.php', ['id' => $this->cm->id]),
                get_string('backto', '', $this->cm->get_formatted_name()),
                ['class' => 'd-inline-block mb-3']
            ) . $OUTPUT->render($avatar->info);
        } else {
            $avatar = $DB->get_record('avatar', ['id' => $this->cm->instance], '*', MUST_EXIST);
            require_capability('mod/avatar:view', $this->context);
            // Completion and trigger events.
            avatar_view($avatar, $this->course, $this->cm, $this->context);
            $content = $PAGE->get_renderer('mod_avatar')->display_avatar_activity($avatar, $this->cm, $this->course);
        }

        $PAGE->requires->js_call_amd('mod_avatar/avatar_assign', 'pickAvatar', []);
        $PAGE->requires->js_call_amd('format_popups/avatar', 'init', []);

        $attributes = [
            'class' => 'format-popups-avatar',
            'data-contextid' => $this->context->id,
            'data-avatarid' => $avatarid,
        ];
        if ($avatarpages) {
            $attributes['data-cmid'] = $this->cm->id;
        }
        return html_writer::tag('div', $content, $attributes);
    }
}
