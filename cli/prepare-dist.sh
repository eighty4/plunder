#!/bin/bash
set -e

_root_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && cd .. && pwd)"

rm -rf "$_root_dir/cli/webapp"
mkdir "$_root_dir/cli/webapp"
cp -r "$_root_dir/webapp/active/dist" "$_root_dir/cli/webapp/active"
cp -r "$_root_dir/webapp/report/dist" "$_root_dir/cli/webapp/report"

printf "\e[32m\033\342\234\224\e[0m copied webapp builds to cli/webapp\n"
